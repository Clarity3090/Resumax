"use server"

import { createClient } from "@/lib/supabase/server"
import { generateText } from "ai"
import { PDFParser } from "pdf2json"
import { Buffer } from "buffer"
import { TextDecoder } from "util"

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

      // Try to extract text using pdf2json
      const pdfParser = new PDFParser()

      resumeText = await new Promise((resolve, reject) => {
        let text = ""

        pdfParser.on("pdfParser_dataError", () => {
          // Fallback to basic text extraction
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

    const prompt = `You are a professional resume writer. Format this resume properly for the role: ${jobTitle} (${yearsExp} years experience).

CURRENT RESUME TEXT:
---
${resumeText.slice(0, 8000)}
---

ANALYSIS FEEDBACK:
Improvements needed: ${JSON.stringify(analysis.improvements || [])}
Missing keywords: ${(suggestions.keywords || []).slice(0, 15).join(", ")}

INSTRUCTIONS:
1. Keep ALL existing information (names, companies, dates, accomplishments)
2. Format as a clean, professional, ATS-friendly resume
3. Add missing sections if needed (Professional Summary, Skills)
4. Enhance weak bullet points with metrics and stronger action verbs
5. Naturally incorporate keywords for ${jobTitle}

OUTPUT FORMAT (exactly like this):

[FULL NAME]
Email: email@example.com | Phone: (555) 123-4567 | LinkedIn: linkedin.com/in/name | Location: City, State

PROFESSIONAL SUMMARY
[2-3 sentences highlighting ${yearsExp}+ years of experience and key qualifications for ${jobTitle}]

CORE SKILLS
[Skill 1] • [Skill 2] • [Skill 3] • [Skill 4] • [Skill 5] • [Skill 6] • [Skill 7] • [Skill 8]

PROFESSIONAL EXPERIENCE

[Job Title] | [Company Name] | [City, State] | [Month Year] - [Month Year]
• [Strong action verb] [specific accomplishment with metric] that resulted in [outcome]
• [Achievement with numbers - percentage, dollar amount, time saved, etc.]
• [Responsibility using power words like Led, Drove, Achieved, Implemented]
• [Another quantified accomplishment relevant to ${jobTitle}]

[Previous Job Title] | [Company Name] | [City, State] | [Month Year] - [Month Year]
• [Accomplishment with metrics]
• [Technical skill or tool used with result]
• [Leadership or initiative with measurable impact]

EDUCATION

[Degree] in [Major] | [University Name] | [City, State] | [Graduation Year]
• GPA: [X.XX] (if 3.5+) • Relevant Coursework: [Course 1], [Course 2], [Course 3]
• Honors/Awards: [If applicable]

PROJECTS (if applicable)
[Project Name] | [Technologies Used]
• [What you built and the impact/result]

CERTIFICATIONS (if applicable)
• [Certification Name] - [Issuing Organization] ([Year])

Return ONLY the formatted resume text. NO explanations, NO markdown code blocks, just the clean resume.`

    const result = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      temperature: 0.3,
    })

    const fixedContent = result.text.trim()

    const { error: updateError } = await supabase
      .from("resumes")
      .update({
        fixed_content: fixedContent,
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

    return { success: true, fixedContent }
  } catch (error: any) {
    return { success: false, error: error?.message || "Failed to fix resume. Please try again." }
  }
}
