"use server"

import { createClient } from "@/lib/supabase/server"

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

export async function analyzeCoverLetter(userId: string, coverLetterText: string, jobTitle?: string) {
  try {
    console.log("[RM] Starting cover letter analysis for user:", userId)
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || user.id !== userId) {
      return { error: "Unauthorized" }
    }

    const { data: profile } = await supabase.from("profiles").select("subscription_tier").eq("id", userId).single()

    const isPremium = profile?.subscription_tier === "premium" || profile?.subscription_tier === "PREMIUM"

    if (!isPremium) {
      return { error: "Premium subscription required" }
    }

    console.log("[RM] Analyzing cover letter text (length):", coverLetterText.length)

    const prompt = `You are an expert cover letter reviewer. Analyze this cover letter and provide detailed feedback.

${jobTitle ? `Target Job: ${jobTitle}\n\n` : ""}Cover Letter:
${coverLetterText}

Provide a comprehensive analysis with:
1. Overall Score (0-100)
2. Strengths (3-5 specific points with examples from the letter)
3. Weaknesses (3-5 specific areas to improve with examples)
4. Tone Analysis (professional, enthusiastic, formal, etc.)
5. Job Match Score (if job title provided, 0-100)
6. Specific Improvements (5-7 actionable suggestions)

Format as JSON with keys: score, strengths (array), weaknesses (array), tone, jobMatchScore, improvements (array)`

    const text = await groqGenerateText(prompt, 0.3)

    console.log("[RM] AI analysis complete")

    let analysis
    try {
      analysis = JSON.parse(text)
    } catch {
      analysis = {
        score: 75,
        strengths: ["Cover letter submitted for review"],
        weaknesses: ["Analysis format error - please try again"],
        tone: "professional",
        jobMatchScore: jobTitle ? 70 : null,
        improvements: ["Please resubmit for detailed analysis"],
      }
    }

    return { data: analysis }
  } catch (error) {
    console.error("[RM] Cover letter analysis error:", error)
    return { error: "Failed to analyze cover letter" }
  }
}

export async function fixCoverLetter(userId: string, coverLetterText: string, jobTitle?: string) {
  try {
    console.log("[RM] Starting cover letter fix for user:", userId)
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || user.id !== userId) {
      return { error: "Unauthorized" }
    }

    const { data: profile } = await supabase.from("profiles").select("subscription_tier").eq("id", userId).single()

    const isPremium = profile?.subscription_tier === "premium" || profile?.subscription_tier === "PREMIUM"

    if (!isPremium) {
      return { error: "Premium subscription required" }
    }

    console.log("[RM] Fixing cover letter text (length):", coverLetterText.length)

    const prompt = `You are an expert cover letter writer. Rewrite this cover letter to be more compelling and effective.

${jobTitle ? `Target Job: ${jobTitle}\n\n` : ""}Original Cover Letter:
${coverLetterText}

IMPORTANT INSTRUCTIONS:
1. Keep all factual information (names, dates, companies, achievements)
2. Enhance weak sections with stronger action verbs and specific examples
3. Improve the opening to grab attention
4. Make the body paragraphs more impactful with metrics when possible
5. Create a memorable closing that prompts action
6. Match the tone to the ${jobTitle ? `${jobTitle} position` : "professional context"}
7. Keep it concise (300-400 words max)
8. Maintain the writer's authentic voice

Provide ONLY the rewritten cover letter text, properly formatted with paragraphs.`

    const text = await groqGenerateText(prompt, 0.4)

    console.log("[RM] AI fix complete")

    return { data: { fixedText: text.trim() } }
  } catch (error) {
    console.error("[RM] Cover letter fix error:", error)
    return { error: "Failed to fix cover letter" }
  }
}
