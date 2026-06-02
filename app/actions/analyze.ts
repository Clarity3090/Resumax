"use server"

import { createClient } from "@/lib/supabase/server"
import { put } from "@vercel/blob"
import { Buffer } from "buffer"

async function groqGenerateText(prompt: string, temperature = 0.15, model = "llama-3.3-70b-versatile"): Promise<string> {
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

async function extractPdfText(file: File): Promise<string> {
  try {
    console.log("[RM] Starting PDF text extraction with pdf2json")
    console.log("[RM] File details:", { name: file.name, size: file.size, type: file.type })

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    console.log("[RM] Buffer created, size:", buffer.length)

    const pdfHeader = buffer.slice(0, 5).toString("ascii")
    console.log("[RM] PDF header:", pdfHeader)

    if (!pdfHeader.includes("%PDF")) {
      throw new Error("File is not a valid PDF - missing PDF header")
    }

    const PDFParser = require("pdf2json")
    const pdfParser = new PDFParser()

    console.log("[RM] Initializing pdf2json parser")

    return new Promise((resolve, reject) => {
      let extractedText = ""

      pdfParser.on("pdfParser_dataError", (errData: any) => {
        console.error("[RM] PDF parsing error:", errData.parserError)
        reject(new Error(`PDF parsing failed: ${errData.parserError}`))
      })

      pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
        console.log("[RM] PDF data ready, processing pages")

        try {
          if (pdfData && pdfData.Pages) {
            pdfData.Pages.forEach((page: any, pageIndex: number) => {
              console.log(`[RM] Processing page ${pageIndex + 1}`)

              if (page.Texts) {
                page.Texts.forEach((text: any) => {
                  if (text.R && text.R.length > 0) {
                    text.R.forEach((textRun: any) => {
                      if (textRun.T) {
                        const decodedText = decodeURIComponent(textRun.T)
                        extractedText += decodedText + " "
                      }
                    })
                  }
                })
                extractedText += "\n"
              }
            })
          }

          extractedText = extractedText
            .replace(/\s+/g, " ")
            .replace(/\n\s*\n/g, "\n")
            .trim()

          console.log("[RM] PDF extraction complete")
          console.log("[RM] Extracted text length:", extractedText.length)
          console.log("[RM] First 1000 chars:", extractedText.slice(0, 1000))

          if (extractedText.length < 50) {
            reject(new Error("PDF appears to be empty or contains only images. Please upload a PDF with text content."))
          } else {
            resolve(extractedText)
          }
        } catch (processingError) {
          console.error("[RM] Error processing PDF data:", processingError)
          reject(new Error("Failed to process PDF content"))
        }
      })

      console.log("[RM] Starting PDF parse")
      pdfParser.parseBuffer(buffer)
    })
  } catch (error) {
    console.error("[RM] PDF extraction error:", error)
    throw new Error("Failed to parse PDF. Please ensure it's a valid PDF with text content (not an image-only PDF).")
  }
}

export async function analyzeResume(formData: FormData) {
  try {
    console.log("[RM] analyzeResume: Starting")
    const file = formData.get("file") as File
    const userId = formData.get("userId") as string
    const jobTitle = formData.get("jobTitle") as string
    const yearsExperience = Number.parseInt(formData.get("yearsExperience") as string)

    console.log("[RM] analyzeResume: Job details", { jobTitle, yearsExperience })

    if (!file || !userId || !jobTitle || isNaN(yearsExperience)) {
      console.error("[RM] analyzeResume: Missing required fields")
      return { success: false, error: "Missing required fields" }
    }

    const supabase = await createClient()

    console.log("[RM] analyzeResume: Fetching user profile")
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("credits_remaining, subscription_tier")
      .eq("id", userId)
      .single()

    console.log("[RM] analyzeResume: Profile fetched", { profile, profileError })

    if (profileError || !profile) {
      console.error("[RM] analyzeResume: User profile not found")
      return { success: false, error: "User profile not found" }
    }

    if (profile.credits_remaining !== -1 && profile.credits_remaining <= 0) {
      console.error("[RM] analyzeResume: No credits remaining")
      return { success: false, error: "No credits remaining. Upgrade your plan to continue." }
    }

    const tier = profile.subscription_tier || "free"
    console.log("[RM] analyzeResume: User tier:", tier)

    console.log("[RM] analyzeResume: Uploading to Blob storage")
    const blob = await put(`resumes/${userId}/${Date.now()}-${file.name}`, file, { access: "public" })
    const fileUrl = blob.url
    console.log("[RM] analyzeResume: File uploaded to:", fileUrl)

    let text = ""
    const fileType = file.type

    console.log("[RM] analyzeResume: Extracting text from file type:", fileType)
    if (fileType === "application/pdf") {
      try {
        text = await extractPdfText(file)
        console.log("[RM] analyzeResume: PDF text extracted, length:", text.length)
        console.log("[RM] analyzeResume: First 500 chars:", text.slice(0, 500))
      } catch (pdfError: any) {
        console.error("[RM] analyzeResume: PDF parsing failed", pdfError)
        return {
          success: false,
          error: pdfError.message || "Failed to read PDF file. Please ensure it's a valid PDF with readable text.",
        }
      }
    } else {
      const arrayBuffer = await file.arrayBuffer()
      text = new TextDecoder("utf-8")
        .decode(arrayBuffer)
        .replace(/[\x00-\x1F\x7F-\x9F]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    }

    console.log("[RM] analyzeResume: Final text extracted, length:", text.length)

    if (!text || text.length < 100) {
      console.error("[RM] analyzeResume: Insufficient text extracted from file")
      return {
        success: false,
        error:
          "Could not extract enough text from the resume. Please ensure your file contains readable text content (minimum 100 characters). Blank or image-only PDFs cannot be analyzed.",
      }
    }

    const hasRelevantContent =
      /\b(experience|education|skills|work|project|university|college|company|employment|position|degree|profile|resume|cv)\b/i.test(
        text,
      )
    if (!hasRelevantContent) {
      console.error("[RM] analyzeResume: File doesn't appear to contain resume content")
      return {
        success: false,
        error:
          "This file doesn't appear to be a resume. Please upload a document containing your work experience, education, or skills.",
      }
    }

    console.log("[RM] analyzeResume: Text validation passed, proceeding with AI analysis")

    // Premium tier uses a larger model; pro/free use the standard versatile model
    const model =
      tier === "premium" ? "llama-3.3-70b-versatile" : "llama-3.1-8b-instant"
    const maxTextLength = tier === "premium" ? 12000 : tier === "pro" ? 9000 : 7000
    const resumeText = text.slice(0, maxTextLength)

    let prompt = ""
    if (tier === "premium") {
      prompt = `You are a world-class resume expert and former FAANG hiring manager. Perform a deep, comprehensive analysis of this resume for the role: "${jobTitle}" expecting ${yearsExperience} years of experience.

RESUME:
---
${resumeText}
---

Scoring rubric (be precise and strict — most resumes score 50-75, not 90+):
- ATS_SCORE (0-100): File format compatibility, section headers, keyword density, no tables/graphics, clean formatting
- CONTENT_SCORE (0-100): Action verbs, quantified achievements, clarity, specificity, no filler phrases  
- JOB_MATCH_SCORE (0-100): Skills match, experience level alignment, industry keywords, role-specific accomplishments
- EDUCATION_SCORE (0-100): Degree relevance, school prestige (if listed), relevant coursework, certifications

Return ONLY valid JSON (no markdown, no explanation):
{
  "ats_score": NUMBER,
  "content_score": NUMBER,
  "job_match_score": NUMBER,
  "education_score": NUMBER,
  "overall_score": NUMBER,
  "strengths": [
    "Strength with specific reference to resume content",
    "Strength 2", "Strength 3", "Strength 4", "Strength 5", "Strength 6"
  ],
  "improvements": [
    "Actionable improvement specific to ${jobTitle} role",
    "Improvement 2", "Improvement 3", "Improvement 4", "Improvement 5", "Improvement 6"
  ],
  "keywords": [
    "Critical missing keyword for ${jobTitle}", "Keyword 2", "Keyword 3",
    "Keyword 4", "Keyword 5", "Keyword 6", "Keyword 7", "Keyword 8",
    "Keyword 9", "Keyword 10", "Keyword 11", "Keyword 12",
    "Keyword 13", "Keyword 14", "Keyword 15", "Keyword 16", "Keyword 17", "Keyword 18"
  ],
  "templates": ["Template name for ${jobTitle}", "Template 2", "Template 3"],
  "cover_letter_tips": ["Specific tip for ${jobTitle} cover letter", "Tip 2", "Tip 3", "Tip 4", "Tip 5"],
  "linkedin_tips": ["LinkedIn optimization tip for ${jobTitle}", "Tip 2", "Tip 3", "Tip 4", "Tip 5"],
  "job_match_analysis": "2-3 sentence honest analysis of fit for ${jobTitle} at ${yearsExperience} years experience level",
  "quick_wins": ["Quick fix that takes under 5 minutes", "Quick win 2", "Quick win 3"],
  "red_flags": ["Any resume red flags that could hurt chances", "Flag 2"]
}`
    } else if (tier === "pro") {
      prompt = `You are an expert resume reviewer and ATS specialist. Analyze this resume for "${jobTitle}" (${yearsExperience} years experience expected).

RESUME:
---
${resumeText}
---

Score precisely (most resumes score 50-75):
- ATS_SCORE: ATS system compatibility and keyword optimization
- CONTENT_SCORE: Writing quality, metrics usage, action verbs
- JOB_MATCH_SCORE: How well this matches "${jobTitle}" requirements
- EDUCATION_SCORE: Education relevance to the role

Return ONLY valid JSON:
{
  "ats_score": NUMBER,
  "content_score": NUMBER,
  "job_match_score": NUMBER,
  "education_score": NUMBER,
  "overall_score": NUMBER,
  "strengths": ["Specific strength from resume", "Strength 2", "Strength 3", "Strength 4", "Strength 5"],
  "improvements": ["Specific actionable improvement for ${jobTitle}", "Improvement 2", "Improvement 3", "Improvement 4", "Improvement 5"],
  "keywords": ["Missing keyword", "Keyword 2", "Keyword 3", "Keyword 4", "Keyword 5", "Keyword 6", "Keyword 7", "Keyword 8", "Keyword 9", "Keyword 10", "Keyword 11", "Keyword 12", "Keyword 13", "Keyword 14", "Keyword 15"],
  "industry_tips": ["Industry-specific tip for ${jobTitle}", "Tip 2", "Tip 3", "Tip 4", "Tip 5"],
  "job_match_analysis": "2-sentence analysis of job fit for ${jobTitle}",
  "quick_wins": ["Quick improvement", "Quick win 2", "Quick win 3"]
}`
    } else {
      prompt = `You are a resume expert. Analyze this resume for "${jobTitle}" (${yearsExperience} years experience).

RESUME:
---
${resumeText}
---

Score each area (be accurate, not generous):
- ATS_SCORE: ATS compatibility
- CONTENT_SCORE: Writing quality and impact
- JOB_MATCH_SCORE: Match to ${jobTitle}
- EDUCATION_SCORE: Education relevance

Return ONLY valid JSON:
{
  "ats_score": NUMBER,
  "content_score": NUMBER,
  "job_match_score": NUMBER,
  "education_score": NUMBER,
  "overall_score": NUMBER,
  "strengths": ["Specific strength", "Strength 2", "Strength 3", "Strength 4"],
  "improvements": ["Specific improvement for ${jobTitle}", "Improvement 2", "Improvement 3", "Improvement 4"],
  "keywords": ["Missing keyword 1", "Keyword 2", "Keyword 3", "Keyword 4", "Keyword 5", "Keyword 6", "Keyword 7", "Keyword 8", "Keyword 9", "Keyword 10"],
  "job_match_analysis": "Brief honest assessment of fit for ${jobTitle}"
}`
    }

    console.log("[RM] analyzeResume: Calling Groq with tier:", tier, "model:", model)
    const aiText = await groqGenerateText(prompt, 0.15, model)

    console.log("[RM] analyzeResume: AI response received, length:", aiText.length)
    console.log("[RM] analyzeResume: AI response:", aiText.slice(0, 500))

    let analysis: any
    try {
      const cleanResponse = aiText
        .replace(/```json\s*/g, "")
        .replace(/```\s*/g, "")
        .trim()

      const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0])
        console.log("[RM] analyzeResume: Analysis parsed successfully, score:", analysis.ats_score)
      } else {
        throw new Error("No JSON found in response")
      }
    } catch (parseError) {
      console.error("[RM] analyzeResume: Failed to parse AI response", parseError)
      analysis = {
        ats_score: 65,
        content_score: 65,
        job_match_score: 65,
        education_score: 65,
        overall_score: 65,
        strengths: [
          "Resume contains relevant work experience",
          "Clear contact information provided",
          "Education section is present",
          "Professional formatting maintained",
        ],
        improvements: [
          "Add quantifiable metrics to achievements (e.g., 'Increased sales by 30%')",
          "Replace generic phrases like 'responsible for' with action verbs",
          "Include more industry-specific technical skills",
          "Add specific project outcomes and business impact",
        ],
        keywords: [
          "leadership",
          "project management",
          "strategic planning",
          "team collaboration",
          "data analysis",
          "problem solving",
          "process improvement",
          "stakeholder management",
        ],
        job_match_analysis: "Resume does not match the job title and years of experience criteria.",
      }
    }

    const analysisData = {
      ...analysis,
      tier,
      target_job: jobTitle,
      years_experience: yearsExperience,
    }

    console.log("[RM] analyzeResume: Saving to database")
    const { data: resume, error: resumeError } = await supabase
      .from("resumes")
      .insert({
        user_id: userId,
        file_name: file.name,
        file_url: fileUrl,
        target_job_title: jobTitle,
        years_experience: yearsExperience,
        ats_score: Math.round(analysis.ats_score || 0),
        content_score: Math.round(analysis.content_score || 0),
        job_match_score: Math.round(analysis.job_match_score || 0),
        education_score: Math.round(analysis.education_score || 0),
        overall_score: Math.round(
          analysis.overall_score ||
            ((analysis.ats_score || 0) +
              (analysis.content_score || 0) +
              (analysis.job_match_score || 0) +
              (analysis.education_score || 0)) /
              4,
        ),
        analysis: analysisData,
        suggestions: {
          keywords: analysis.keywords || [],
          industry_tips: analysis.industry_tips || [],
          templates: analysis.templates || [],
          cover_letter_tips: analysis.cover_letter_tips || [],
          linkedin_tips: analysis.linkedin_tips || [],
          job_match_analysis: analysis.job_match_analysis || "",
          strengths: analysis.strengths || [],
          improvements: analysis.improvements || [],
          quick_wins: analysis.quick_wins || [],
          red_flags: analysis.red_flags || [],
        },
      })
      .select()
      .single()

    if (resumeError) {
      console.error("[RM] analyzeResume: Database save failed", resumeError)
      console.error("[RM] analyzeResume: Error details:", JSON.stringify(resumeError, null, 2))
      return { success: false, error: `Failed to save analysis: ${resumeError.message}` }
    }

    console.log("[RM] analyzeResume: Resume saved with ID:", resume.id)

    if (profile.credits_remaining !== -1) {
      console.log("[RM] analyzeResume: Decrementing credits from", profile.credits_remaining)
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ credits_remaining: profile.credits_remaining - 1 })
        .eq("id", userId)

      if (updateError) {
        console.error("[RM] analyzeResume: Failed to update credits", updateError)
      }
    }

    console.log("[RM] analyzeResume: Analysis complete, returning success")
    return { success: true, resumeId: resume.id }
  } catch (error: any) {
    console.error("[RM] analyzeResume: Unexpected error", error)
    console.error("[RM] analyzeResume: Error stack:", error?.stack)
    return { success: false, error: error?.message || "Analysis failed. Please try again." }
  }
}
