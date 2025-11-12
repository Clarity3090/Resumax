"use server"

import { createClient } from "@/lib/supabase/server"
import { generateText } from "ai"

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

    const prompt = `You are a professional resume editor. Your job is to PRESERVE the user's existing resume content while making strategic improvements.

IMPORTANT: You must keep all existing:
- Job titles, company names, and dates
- Core responsibilities and accomplishments  
- Education details
- Contact information
- The user's authentic voice and tone

TARGET JOB: ${jobTitle}

ORIGINAL RESUME TEXT:
---
${resume.file_url ? "User's actual resume content here" : "Resume content"}
---

ANALYSIS & SUGGESTIONS:
${JSON.stringify(analysis.improvements || [], null, 2)}

MISSING KEYWORDS TO ADD NATURALLY:
${suggestions.keywords?.slice(0, 10).join(", ")}

ENHANCEMENT INSTRUCTIONS:
1. Keep ALL existing content - do not remove jobs, education, or accomplishments
2. ONLY improve weak areas:
   - Add metrics where they're missing (e.g., "Managed team" → "Managed team of 8")
   - Strengthen weak action verbs ("Responsible for" → "Led", "Drove", "Achieved")
   - Add keywords naturally where relevant for ${jobTitle}
   - Improve bullet formatting and consistency
3. Add a brief Professional Summary at the top IF one doesn't exist (2-3 sentences highlighting fit for ${jobTitle})
4. Ensure contact info includes: Name, Email, Phone, LinkedIn (use placeholder if missing: linkedin.com/in/firstname-lastname)

OUTPUT FORMAT:
Return the enhanced resume in clean, ATS-friendly format:
- Use clear section headers (CONTACT, SUMMARY, EXPERIENCE, EDUCATION, SKILLS)
- Keep original job titles and dates
- Enhance bullets by adding metrics and stronger verbs
- NO overly creative formatting that breaks ATS
- NO personal pronouns (I, me, my)

Return ONLY the improved resume text (no explanations or commentary).`

    const result = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      temperature: 0.4,
    })

    const fixedContent = result.text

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
