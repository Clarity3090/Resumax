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

    const prompt = `You are a professional resume writer. Create an optimized, ATS-friendly resume that addresses all the issues identified.

Current Issues to Fix:
${analysis.improvements?.join("\n")}

Keywords to Include:
${suggestions.keywords?.join(", ")}

Create a complete, professional resume with these sections:
1. PROFESSIONAL SUMMARY (2-3 impactful sentences)
2. CORE COMPETENCIES (bullet list of key skills)
3. PROFESSIONAL EXPERIENCE (with strong action verbs and quantified achievements)
4. EDUCATION
5. TECHNICAL SKILLS

Format Requirements:
- Use strong action verbs (Led, Developed, Achieved, Spearheaded)
- Include metrics and quantifiable results
- Optimize for ATS with proper keywords
- Professional, clean formatting
- No personal pronouns

Return the complete resume text formatted professionally.`

    const result = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      temperature: 0.6,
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
