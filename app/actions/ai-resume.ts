"use server"

import { createClient } from "@/lib/supabase/server"

export interface AISuggestion {
  type: "bullet" | "summary" | "skills" | "ats" | "rewrite"
  field: string
  original?: string
  suggestion: string
  reason: string
}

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

export async function getAIBulletSuggestions(
  jobTitle: string,
  company: string,
  description: string,
): Promise<{ suggestions: string[]; error?: string }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return { suggestions: [], error: "Unauthorized" }

    const prompt = `You are an expert resume writer. Given this job experience, generate 5 powerful, ATS-optimized bullet points.

Job Title: ${jobTitle}
Company: ${company}
Current Description: ${description || "No description provided"}

Rules:
- Start each bullet with a strong action verb (Led, Built, Increased, Reduced, Designed, etc.)
- Include quantifiable metrics where possible (%, $, time saved, team size, etc.)
- Keep each bullet under 2 lines
- Focus on impact and results, not just duties
- Make them ATS-friendly with relevant keywords

Return ONLY a JSON array of 5 bullet point strings. No markdown, no explanation.
Example: ["Led cross-functional team of 8 engineers to deliver $2M product on time", "Reduced API latency by 40% through Redis caching implementation"]`

    const text = await groqGenerateText(prompt, 0.7)

    const clean = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim()
    const match = clean.match(/\[[\s\S]*\]/)
    if (match) {
      const bullets = JSON.parse(match[0])
      return { suggestions: bullets }
    }

    return { suggestions: [], error: "Failed to parse suggestions" }
  } catch (error: any) {
    return { suggestions: [], error: error.message }
  }
}

export async function getAISkillsSuggestions(
  jobTitle: string,
  existingSkills: string,
): Promise<{ suggestions: string[]; categories: Record<string, string[]>; error?: string }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return { suggestions: [], categories: {}, error: "Unauthorized" }

    const prompt = `You are an expert resume writer and ATS specialist. For a "${jobTitle}" role, suggest the most important skills to include on a resume.

Existing skills: ${existingSkills || "None"}

Return ONLY valid JSON with this structure:
{
  "technical": ["skill1", "skill2", ...],
  "tools": ["tool1", "tool2", ...],
  "soft": ["skill1", "skill2", ...],
  "all": ["combined flat list of top 20 most important skills for this role"]
}

Focus on ATS-critical keywords that hiring managers search for.`

    const text = await groqGenerateText(prompt, 0.3)

    const clean = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim()
    const match = clean.match(/\{[\s\S]*\}/)
    if (match) {
      const data = JSON.parse(match[0])
      return {
        suggestions: data.all || [],
        categories: {
          Technical: data.technical || [],
          Tools: data.tools || [],
          "Soft Skills": data.soft || [],
        },
      }
    }

    return { suggestions: [], categories: {} }
  } catch (error: any) {
    return { suggestions: [], categories: {}, error: error.message }
  }
}

export async function getAISummary(
  personalInfo: any,
  sections: any[],
  targetRole?: string,
): Promise<{ summary: string; error?: string }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return { summary: "", error: "Unauthorized" }

    const experienceSection = sections.find((s) => s.type === "experience")
    const skillsSection = sections.find((s) => s.type === "skills")
    const educationSection = sections.find((s) => s.type === "education")

    const expItems =
      experienceSection?.items?.slice(0, 3).map((i: any) => `${i.title} at ${i.company}`).join(", ") || ""
    const skills = skillsSection?.content?.skills || ""
    const edu = educationSection?.items?.[0]
      ? `${educationSection.items[0].degree} in ${educationSection.items[0].major}`
      : ""

    const prompt = `Write a compelling 3-sentence professional summary for a resume.

Name: ${personalInfo.fullName || "Professional"}
Target Role: ${targetRole || "Not specified"}
Recent Experience: ${expItems}
Key Skills: ${skills}
Education: ${edu}

Requirements:
- 3 sentences max (about 60-80 words)
- Start with years of experience or expertise level
- Mention 2-3 key skills/technologies
- End with value proposition or career goal
- ATS-optimized with relevant keywords
- Do NOT use first person (no "I", "my", "me")
- Return ONLY the summary text, no quotes or formatting`

    const text = await groqGenerateText(prompt, 0.5)

    return { summary: text.trim() }
  } catch (error: any) {
    return { summary: "", error: error.message }
  }
}

export async function getResumeATSScore(
  personalInfo: any,
  sections: any[],
  targetRole?: string,
): Promise<{
  score: number
  issues: string[]
  strengths: string[]
  missingKeywords: string[]
  error?: string
}> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return { score: 0, issues: [], strengths: [], missingKeywords: [], error: "Unauthorized" }

    const resumeText = buildResumeText(personalInfo, sections)

    const prompt = `You are an ATS (Applicant Tracking System) expert. Analyze this resume for ATS compatibility.

Target Role: ${targetRole || "General Professional Role"}

RESUME:
---
${resumeText.slice(0, 4000)}
---

Analyze and return ONLY valid JSON:
{
  "score": NUMBER (0-100, be accurate based on ATS best practices),
  "issues": ["specific issue 1", "specific issue 2", "specific issue 3"],
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "missingKeywords": ["keyword 1", "keyword 2", "keyword 3", "keyword 4", "keyword 5"]
}

Score criteria:
- 90-100: Perfect ATS formatting, all sections present, strong keywords
- 70-89: Good but missing some optimization
- 50-69: Significant improvements needed
- Below 50: Major ATS issues`

    const text = await groqGenerateText(prompt, 0.1)

    const clean = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim()
    const match = clean.match(/\{[\s\S]*\}/)
    if (match) {
      const data = JSON.parse(match[0])
      return {
        score: Math.round(data.score || 0),
        issues: data.issues || [],
        strengths: data.strengths || [],
        missingKeywords: data.missingKeywords || [],
      }
    }

    return { score: 0, issues: [], strengths: [], missingKeywords: [] }
  } catch (error: any) {
    return { score: 0, issues: [], strengths: [], missingKeywords: [], error: error.message }
  }
}

export async function rewriteBulletPoint(
  bullet: string,
  jobTitle: string,
): Promise<{ rewritten: string; error?: string }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return { rewritten: "", error: "Unauthorized" }

    const prompt = `Rewrite this resume bullet point to be more impactful and ATS-optimized for a ${jobTitle} role.

Original: ${bullet}

Rules:
- Start with a powerful action verb
- Add quantifiable metrics if implied (make reasonable estimates if missing)
- Keep under 2 lines
- Make it more specific and results-focused
- Keep the core meaning

Return ONLY the rewritten bullet point, no explanation or quotes.`

    const text = await groqGenerateText(prompt, 0.6)

    return { rewritten: text.trim() }
  } catch (error: any) {
    return { rewritten: "", error: error.message }
  }
}

function buildResumeText(personalInfo: any, sections: any[]): string {
  const lines: string[] = []

  if (personalInfo.fullName) lines.push(personalInfo.fullName)
  const contact = [personalInfo.email, personalInfo.phone, personalInfo.location, personalInfo.linkedin]
    .filter(Boolean)
    .join(" | ")
  if (contact) lines.push(contact)
  lines.push("")

  for (const section of sections) {
    lines.push(section.title.toUpperCase())
    lines.push("---")

    if (section.type === "skills" && section.content?.skills) {
      lines.push(section.content.skills)
    } else if (section.type === "languages" && section.content?.languages) {
      lines.push(section.content.languages)
    } else if (section.items) {
      for (const item of section.items) {
        if (section.type === "experience") {
          lines.push(`${item.title} | ${item.company} | ${item.startDate} - ${item.endDate}`)
          if (item.description) lines.push(item.description)
        } else if (section.type === "education") {
          lines.push(`${item.degree} in ${item.major} | ${item.school} | ${item.year}`)
        } else if (section.type === "projects") {
          lines.push(`${item.name}: ${item.description}`)
        } else if (section.type === "certifications") {
          lines.push(`${item.name} | ${item.issuer} | ${item.date}`)
        }
      }
    }
    lines.push("")
  }

  return lines.join("\n")
}
