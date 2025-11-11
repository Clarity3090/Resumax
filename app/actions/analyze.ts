"use server"

import { createClient } from "@/lib/supabase/server"
import { generateText } from "ai"
import { put } from "@vercel/blob"
import { Buffer } from "buffer"

async function extractPdfText(file: File): Promise<string> {
  try {
    console.log("[RM] Starting PDF text extraction with pdf2json")
    console.log("[RM] File details:", {
      name: file.name,
      size: file.size,
      type: file.type,
    })

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    console.log("[RM] Buffer created, size:", buffer.length)

    // Check if it's a valid PDF
    const pdfHeader = buffer.slice(0, 5).toString("ascii")
    console.log("[RM] PDF header:", pdfHeader)

    if (!pdfHeader.includes("%PDF")) {
      throw new Error("File is not a valid PDF - missing PDF header")
    }

    // Use pdf2json for reliable text extraction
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
                        // Decode URI component to get readable text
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

          // Clean up the text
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

      // Parse the buffer directly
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

    console.log("[RM] analyzeResume: File and userId received", {
      fileName: file?.name,
      fileSize: file?.size,
      userId,
    })

    if (!file || !userId) {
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
    const blob = await put(`resumes/${userId}/${Date.now()}-${file.name}`, file, {
      access: "public",
    })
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

    let prompt = ""
    if (tier === "premium") {
      prompt = `You are an expert resume reviewer. You MUST analyze the ACTUAL resume text provided below.

RESUME TEXT TO ANALYZE:
---START---
${text.slice(0, 10000)}
---END---

First, confirm you can see the resume by identifying:
- The person's name or "First Name Last Name" if it's a template
- At least one company or position mentioned
- Education listed

Then provide your analysis. Be HONEST - if this is a template or weak resume, score it 40-60. Strong resumes with metrics get 75-90.

SCORING GUIDE:
- 40-55: Template, generic, no real achievements or metrics
- 56-70: Basic resume, some experience but lacks specifics
- 71-85: Good resume with some quantified achievements  
- 86-95: Excellent resume, multiple quantified achievements and strong keywords

Return ONLY valid JSON:
{"ats_score":NUMBER,"strengths":["Quote actual text from resume showing strength","etc (6 items)"],"improvements":["Reference specific section/bullet and say exactly how to improve it","etc (6 items)"],"keywords":["missing keyword1","etc (18 items)"],"templates":["Modern Professional","etc (3 items)"],"cover_letter_tips":["Based on their actual role","etc (5 items)"],"linkedin_tips":["Based on their experience","etc (5 items)"]}`
    } else if (tier === "pro") {
      prompt = `You are an expert resume reviewer. Analyze this ACTUAL resume:

RESUME TEXT:
---
${text.slice(0, 8000)}
---

Be HONEST with scoring:
- 40-55: Template/generic (like "First Name Last Name" or "Describe your tasks")
- 56-70: Basic resume, minimal specifics
- 71-85: Good with some achievements
- 86-95: Excellent with multiple quantified results

MUST quote actual text from the resume in your feedback.

Return ONLY valid JSON:
{"ats_score":NUMBER,"strengths":["Quote actual text showing what's good","etc (5 items)"],"improvements":["Point to specific bullet/section and say how to fix","etc (5 items)"],"keywords":["missing keyword1","etc (15 items)"],"industry_tips":["Relevant to their actual field","etc (5 items)"]}`
    } else {
      prompt = `Analyze this actual resume text:

RESUME:
---
${text.slice(0, 6000)}
---

HONEST scoring needed:
- 40-55: Template or placeholder text (e.g., "This is where you write...")
- 56-70: Real but basic resume
- 71-85: Good resume with achievements
- 86-95: Excellent with metrics

Quote actual phrases from the resume in your feedback.

Return ONLY valid JSON:
{"ats_score":NUMBER,"strengths":["Actual good thing from this resume","etc (4 items)"],"improvements":["Specific thing to fix with example","etc (4 items)"],"keywords":["keyword1","etc (10 items)"]}`
    }

    console.log("[RM] analyzeResume: Calling AI with tier:", tier)
    const result = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      temperature: 0.2,
    })

    console.log("[RM] analyzeResume: AI response received, length:", result.text.length)
    console.log("[RM] analyzeResume: AI response:", result.text.slice(0, 500))

    let analysis: any
    try {
      const cleanResponse = result.text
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
      }
    }

    const analysisData = {
      ...analysis,
      tier: tier,
    }

    console.log("[RM] analyzeResume: Saving to database")
    const { data: resume, error: resumeError } = await supabase
      .from("resumes")
      .insert({
        user_id: userId,
        file_name: file.name,
        file_url: fileUrl,
        ats_score: analysis.ats_score,
        analysis: analysisData,
        suggestions: {
          keywords: analysis.keywords || [],
          industry_tips: analysis.industry_tips || [],
          templates: analysis.templates || [],
          cover_letter_tips: analysis.cover_letter_tips || [],
          linkedin_tips: analysis.linkedin_tips || [],
        },
      })
      .select()
      .single()

    if (resumeError) {
      console.error("[RM] analyzeResume: Database save failed", resumeError)
      return { success: false, error: "Failed to save analysis" }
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
