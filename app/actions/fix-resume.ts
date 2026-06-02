"use server"

import { createClient } from "@/lib/supabase/server"
import { PDFParser } from "pdf2json"
import { Buffer } from "buffer"
import { TextDecoder } from "util"
import { put } from "@vercel/blob"
import { jsPDF } from "jspdf"

async function groqGenerateText(prompt: string, temperature = 0.3, model = "llama-3.3-70b-versatile"): Promise<string> {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      temperature,
      messages: [{ role: "user", content: prompt }],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Groq API error: ${response.status} – ${err}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content ?? ""
}

export async function fixResume(resumeId: string, userId: string) {
  try {
    const supabase = await createClient()

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("credits_remaining, subscription_tier")
      .eq("id", userId)
      .single()

    if (profileError || !profile) {
      return { success: false, error: "User profile not found" }
    }

    if (profile.credits_remaining !== -1 && profile.credits_remaining <= 0) {
      return { success: false, error: "No credits remaining. Upgrade your plan to continue." }
    }

    const { data: resume, error: resumeError } = await supabase
      .from("resumes")
      .select("*")
      .eq("id", resumeId)
      .eq("user_id", userId)
      .single()

    if (resumeError || !resume) {
      return { success: false, error: "Resume not found" }
    }

    const analysis = resume.analysis || {}
    const suggestions = resume.suggestions || {}
    const jobTitle = resume.target_job_title || "the target role"
    const yearsExp = resume.years_experience || 0

    let resumeText = ""
    try {
      const response = await fetch(resume.file_url)
      const arrayBuffer = await response.arrayBuffer()

      const pdfParser = new PDFParser()

      resumeText = await new Promise((resolve, reject) => {
        let text = ""

        pdfParser.on("pdfParser_dataError", () => {
          const decoder = new TextDecoder("utf-8")
          resolve(
            decoder
              .decode(arrayBuffer)
              .replace(/[\x00-\x1F\x7F-\x9F]/g, " ")
              .trim(),
          )
        })

        pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
          if (pdfData?.Pages) {
            pdfData.Pages.forEach((page: any) => {
              if (page.Texts) {
                page.Texts.forEach((textItem: any) => {
                  if (textItem.R) {
                    textItem.R.forEach((r: any) => {
                      if (r.T) {
                        text += decodeURIComponent(r.T) + " "
                      }
                    })
                  }
                })
                text += "\n"
              }
            })
          }
          resolve(text.replace(/\s+/g, " ").trim())
        })

        pdfParser.parseBuffer(Buffer.from(arrayBuffer))
      })
    } catch (fetchError) {
      console.error("[RM] Failed to fetch resume content:", fetchError)
      resumeText = "Resume content not available"
    }

    const prompt = `You are a professional resume writer. Create an optimized, ATS-friendly resume for: ${jobTitle} (${yearsExp} years experience).

CURRENT RESUME TEXT:
---
${resumeText.slice(0, 8000)}
---

ANALYSIS FEEDBACK:
Improvements needed: ${JSON.stringify(analysis.improvements || [])}
Missing keywords: ${(suggestions.keywords || []).slice(0, 15).join(", ")}

FORMATTING REQUIREMENTS - MATCH THIS EXACT LAYOUT:

First Name Last Name
123 Maple Dr.   617-555-1234
Anywhere, MA 02116  email@email.com


Profile
[2-3 sentences about what work you'd like to do, what motivates you, and what you want employers to know]


Experience
MM/YYYY-MM/YYYY    [Job Title]
[Company Name] – [City, State]
• Describe tasks and responsibilities with specific numbers showing growth
• Use action verbs and quantify accomplishments
• List jobs in reverse chronological order
• Do not end bullet points with punctuation

MM/YYYY-MM/YYYY    [Previous Job Title]
[Company Name] – [City, State]
• Include relevant volunteer or internship experience
• Focus on achievements and measurable results


Education
YYYY           [Degree]: [Major]
[University Name] - [City]


Interest
• [Interest 1]
• [Interest 2]
• [Interest 3]
• [Interest 4]

CRITICAL RULES:
1. Keep ALL existing information (names, companies, dates, accomplishments)
2. Use simple, clean formatting with proper spacing
3. Dates in MM/YYYY-MM/YYYY format on the left
4. Job titles and companies clearly separated
5. Bullet points without ending punctuation
6. Add missing keywords naturally in bullet points
7. Enhance accomplishments with metrics where possible
8. Keep it professional and ATS-friendly

Return ONLY the formatted resume text. NO explanations, NO markdown, just the clean resume matching the format above.`

    const fixedContent = (await groqGenerateText(prompt, 0.3)).trim()

    const pdfBlob = await generatePDF(fixedContent, resume.file_name)

    const { error: updateError } = await supabase
      .from("resumes")
      .update({
        fixed_content: fixedContent,
        fixed_url: pdfBlob.url,
        fixed_at: new Date().toISOString(),
      })
      .eq("id", resumeId)

    if (updateError) {
      return { success: false, error: "Failed to save fixed resume" }
    }

    if (profile.credits_remaining !== -1) {
      await supabase
        .from("profiles")
        .update({ credits_remaining: profile.credits_remaining - 1 })
        .eq("id", userId)
    }

    return { success: true, fixedContent, pdfUrl: pdfBlob.url }
  } catch (error: any) {
    return { success: false, error: error?.message || "Failed to fix resume. Please try again." }
  }
}

async function generatePDF(content: string, originalFileName: string) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 40
  const maxWidth = pageWidth - 2 * margin

  let y = margin

  const lines = content.split("\n")

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()

    if (y > pageHeight - margin) {
      doc.addPage()
      y = margin
    }

    if (!line) {
      y += 12
      continue
    }

    if (i === 0 || line.match(/^[A-Z][a-z]+ [A-Z][a-z]+$/)) {
      doc.setFontSize(18)
      doc.setFont("helvetica", "bold")
      y += 5
    } else if (
      line.match(
        /^(Profile|Experience|Education|Interest|Skills|Certifications|Projects|Professional Summary|Core Skills)$/i,
      )
    ) {
      doc.setFontSize(14)
      doc.setFont("helvetica", "bold")
      y += 15
    } else if (line.startsWith("•")) {
      doc.setFontSize(11)
      doc.setFont("helvetica", "normal")
    } else {
      doc.setFontSize(11)
      doc.setFont("helvetica", "normal")
    }

    const splitLines = doc.splitTextToSize(line, maxWidth)
    doc.text(splitLines, margin, y)
    y += splitLines.length * 14
  }

  const pdfBuffer = doc.output("arraybuffer")
  const blob = new Blob([pdfBuffer], { type: "application/pdf" })

  const fileName = originalFileName.replace(/\.[^/.]+$/, "") + "-optimized.pdf"

  const uploadedBlob = await put(fileName, blob, {
    access: "public",
    contentType: "application/pdf",
    addRandomSuffix: true,
  })

  return uploadedBlob
}
