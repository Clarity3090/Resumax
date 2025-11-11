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

    const prompt = `
You are a professional resume writer. Improve the user's resume while preserving their original voice and content as much as possible.

Use the following improvement notes:
${analysis.improvements?.join("\n")}

Important Requirements:
- Keep existing job titles, dates, accomplishments, and meaning whenever possible
- Reword sentences only when clarity or professionalism needs improvement
- Strengthen action verbs and sentence structure without changing experience
- Add measurable impact (metrics) where logical and helpful
- Maintain the user's tone so the resume still feels like theirs

ATS Keyword Integration:
${suggestions.keywords?.join(", ")}

Add a **Contact + Socials section** at the top formatted cleanly:
- Name (pulled from resume if available)
- Email (from resume if available)
- Phone (if available)
- LinkedIn (Create a professional LinkedIn URL placeholder: linkedin.com/in/firstname-lastname)
- GitHub or Portfolio (if relevant based on job roles)

Resume Format to Output:

CONTACT INFORMATION
Name
Email · Phone · LinkedIn URL · GitHub/Portfolio URL

PROFESSIONAL SUMMARY
(2-3 impactful sentences based on their background; highlight strengths and value)

CORE COMPETENCIES
(Bullet list of skills using ATS keywords)

PROFESSIONAL EXPERIENCE
[Job Title] — [Company], [Location] | [Dates]
• Improve bullets for clarity and impact while keeping original meaning
• Strengthen verbs & add measurable achievements where possible

EDUCATION
(List degrees, school names, years or "Expected graduation" if still enrolled)

TECHNICAL SKILLS
(Group by category: Programming, Tools, Platforms, etc.)

Formatting Rules:
- No personal pronouns (I, me, my)
- No overly fluffy wording
- Clean, simple, professional formatting
- Ensure sections are skimmable and ATS-friendly

Return ONLY the completed rewritten resume (no explanation text).
`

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
