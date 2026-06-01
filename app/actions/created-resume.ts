"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { jsPDF } from "jspdf"
import { put } from "@vercel/blob"

export async function createResume(title: string) {
  console.log("[RM] createResume: Creating new resume with title:", title)
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    console.log("[RM] createResume: No user found")
    return { error: "Unauthorized" }
  }

  const { data, error } = await supabase
    .from("created_resumes")
    .insert({
      user_id: user.id,
      title,
      personal_info: {
        fullName: "",
        email: "",
        phone: "",
        location: "",
        linkedin: "",
        website: "",
      },
      sections: [],
    })
    .select()
    .single()

  if (error) {
    console.log("[RM] createResume: Error creating resume:", error)
    return { error: error.message }
  }

  console.log("[RM] createResume: Resume created successfully:", data.id)
  revalidatePath("/dashboard/creator")
  return { data }
}

export async function updateResume(id: string, updates: any) {
  console.log("[RM] updateResume: Updating resume:", id)
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { data, error } = await supabase
    .from("created_resumes")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single()

  if (error) {
    console.log("[RM] updateResume: Error:", error)
    return { error: error.message }
  }

  revalidatePath("/dashboard/creator")
  revalidatePath(`/dashboard/creator/${id}`)
  return { data }
}

export async function deleteResume(id: string) {
  console.log("[RM] deleteResume: Deleting resume:", id)
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { error } = await supabase.from("created_resumes").delete().eq("id", id).eq("user_id", user.id)

  if (error) {
    console.log("[RM] deleteResume: Error:", error)
    return { error: error.message }
  }

  revalidatePath("/dashboard/creator")
  return { success: true }
}

export async function exportResume(resumeId: string, userId: string) {
  try {
    console.log("[RM] exportResume: Exporting resume:", resumeId)
    const supabase = await createClient()

    // Check user credits
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("credits_remaining, subscription_tier")
      .eq("id", userId)
      .single()

    if (profileError || !profile) {
      return { success: false, error: "User profile not found" }
    }

    // Check if user has credits (unless unlimited)
    if (profile.credits_remaining !== -1 && profile.credits_remaining <= 0) {
      return { success: false, error: "No credits remaining. Upgrade your plan to continue." }
    }

    // Get the resume
    const { data: resume, error: resumeError } = await supabase
      .from("created_resumes")
      .select("*")
      .eq("id", resumeId)
      .eq("user_id", userId)
      .single()

    if (resumeError || !resume) {
      return { success: false, error: "Resume not found" }
    }

    // Generate PDF
    const pdfBlob = await generateResumePDF(resume)

    // Deduct credit (if not unlimited)
    if (profile.credits_remaining !== -1) {
      await supabase
        .from("profiles")
        .update({ credits_remaining: profile.credits_remaining - 1 })
        .eq("id", userId)
    }

    console.log("[RM] exportResume: Successfully exported resume")
    return { success: true, pdfUrl: pdfBlob.url }
  } catch (error: any) {
    console.error("[RM] exportResume: Error:", error)
    return { success: false, error: error?.message || "Failed to export resume" }
  }
}

async function generateResumePDF(resume: any) {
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

  const personalInfo = resume.personal_info || {}
  const sections = resume.sections || []

  // Personal Info Header
  doc.setFontSize(24)
  doc.setFont("helvetica", "bold")
  const nameText = personalInfo.fullName || "Your Name"
  doc.text(nameText, pageWidth / 2, y, { align: "center" })
  y += 30

  // Contact Info
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  const contactParts = []
  if (personalInfo.phone) contactParts.push(personalInfo.phone)
  if (personalInfo.email) contactParts.push(personalInfo.email)
  if (personalInfo.location) contactParts.push(personalInfo.location)
  if (personalInfo.linkedin) contactParts.push(personalInfo.linkedin)
  
  const contactText = contactParts.join(" • ")
  doc.text(contactText, pageWidth / 2, y, { align: "center" })
  y += 25

  // Line separator
  doc.setLineWidth(1)
  doc.line(margin, y, pageWidth - margin, y)
  y += 20

  // Personal info additions (website, github)
  if (personalInfo.website || personalInfo.github) {
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    const extraContact = []
    if (personalInfo.website) extraContact.push(personalInfo.website)
    if (personalInfo.github) extraContact.push(personalInfo.github)
    doc.text(extraContact.join(" • "), pageWidth / 2, y, { align: "center" })
    y += 20
  }

  // Sections
  for (const section of sections) {
    if (y > pageHeight - 100) {
      doc.addPage()
      y = margin
    }

    // Section Title
    doc.setFontSize(11)
    doc.setFont("helvetica", "bold")
    const titleText = section.title.toUpperCase()
    doc.text(titleText, margin, y)
    y += 4
    doc.setLineWidth(0.75)
    doc.line(margin, y, pageWidth - margin, y)
    y += 12

    doc.setFontSize(10.5)
    doc.setFont("helvetica", "normal")

    // Professional Summary
    if (section.type === "summary" && section.content?.text) {
      doc.setFontSize(10.5)
      doc.setFont("helvetica", "normal")
      const summaryLines = doc.splitTextToSize(section.content.text, maxWidth)
      doc.text(summaryLines, margin, y)
      y += summaryLines.length * 13 + 8
    }

    // Experience items
    if (section.type === "experience" && section.items) {
      for (const item of section.items) {
        if (y > pageHeight - 80) {
          doc.addPage()
          y = margin
        }

        doc.setFont("helvetica", "bold")
        doc.text(item.title || "Job Title", margin, y)
        
        const dateText = [item.startDate, item.endDate].filter(Boolean).join(" – ")
        if (dateText) {
          doc.text(dateText, pageWidth - margin, y, { align: "right" })
        }
        y += 13

        doc.setFont("helvetica", "italic")
        const companyLine = [item.company, item.location].filter(Boolean).join(" | ")
        doc.text(companyLine, margin, y)
        y += 14

        doc.setFont("helvetica", "normal")
        if (item.description) {
          const bullets = item.description.split("\n").filter((l: string) => l.trim())
          for (const bullet of bullets) {
            const cleaned = bullet.trim().replace(/^[-•]\s*/, "")
            if (cleaned) {
              const lines = doc.splitTextToSize(`• ${cleaned}`, maxWidth - 10)
              doc.text(lines, margin + 10, y)
              y += lines.length * 14
            }
          }
        }
        y += 10
      }
    }

    // Education items
    if (section.type === "education" && section.items) {
      for (const item of section.items) {
        if (y > pageHeight - 60) {
          doc.addPage()
          y = margin
        }

        doc.setFont("helvetica", "bold")
        doc.text(`${item.degree || ""}: ${item.major || ""}`, margin, y)
        if (item.year) {
          doc.text(item.year, pageWidth - margin, y, { align: "right" })
        }
        y += 14

        doc.setFont("helvetica", "normal")
        doc.text(item.school || "", margin, y)
        y += 20
      }
    }

    // Skills
    if (section.type === "skills" && section.content?.skills) {
      const skillsText = section.content.skills
      const lines = doc.splitTextToSize(skillsText, maxWidth)
      doc.text(lines, margin, y)
      y += lines.length * 14 + 10
    }

    // Projects
    if (section.type === "projects" && section.items) {
      for (const item of section.items) {
        if (y > pageHeight - 60) {
          doc.addPage()
          y = margin
        }

        doc.setFont("helvetica", "bold")
        doc.text(item.name || "Project", margin, y)
        y += 14

        doc.setFont("helvetica", "normal")
        const desc = doc.splitTextToSize(item.description || "", maxWidth)
        doc.text(desc, margin, y)
        y += desc.length * 14 + 10
      }
    }

    // Certifications
    if (section.type === "certifications" && section.items) {
      for (const item of section.items) {
        if (y > pageHeight - 50) {
          doc.addPage()
          y = margin
        }

        doc.setFont("helvetica", "bold")
        doc.text(item.name || "Certification", margin, y)
        if (item.date) {
          doc.text(item.date, pageWidth - margin, y, { align: "right" })
        }
        y += 14

        doc.setFont("helvetica", "normal")
        doc.text(item.issuer || "", margin, y)
        y += 18
      }
    }

    // Languages
    if (section.type === "languages" && section.content?.languages) {
      const langLines = section.content.languages.split("\n").filter((l: string) => l.trim())
      for (const line of langLines) {
        if (y > pageHeight - 40) {
          doc.addPage()
          y = margin
        }
        doc.text(line, margin, y)
        y += 14
      }
      y += 10
    }

    // Volunteer
    if (section.type === "volunteer" && section.items) {
      for (const item of section.items) {
        if (y > pageHeight - 70) {
          doc.addPage()
          y = margin
        }

        doc.setFont("helvetica", "bold")
        doc.text(item.role || "Role", margin, y)
        const dateText = `${item.startDate || ""} - ${item.endDate || ""}`.trim()
        if (dateText.length > 2) {
          doc.text(dateText, pageWidth - margin, y, { align: "right" })
        }
        y += 14

        doc.setFont("helvetica", "italic")
        doc.text(item.organization || "", margin, y)
        y += 16

        doc.setFont("helvetica", "normal")
        if (item.description) {
          const bullets = item.description.split("\n").filter((l: string) => l.trim())
          for (const bullet of bullets) {
            const cleaned = bullet.trim().replace(/^[-•]\s*/, "")
            if (cleaned) {
              const lines = doc.splitTextToSize(`• ${cleaned}`, maxWidth - 10)
              doc.text(lines, margin + 10, y)
              y += lines.length * 14
            }
          }
        }
        y += 10
      }
    }

    // Awards
    if (section.type === "awards" && section.items) {
      for (const item of section.items) {
        if (y > pageHeight - 50) {
          doc.addPage()
          y = margin
        }

        doc.setFont("helvetica", "bold")
        doc.text(item.name || "Award", margin, y)
        if (item.date) {
          doc.text(item.date, pageWidth - margin, y, { align: "right" })
        }
        y += 14

        doc.setFont("helvetica", "normal")
        if (item.description) {
          const desc = doc.splitTextToSize(item.description, maxWidth)
          doc.text(desc, margin, y)
          y += desc.length * 14
        }
        y += 18
      }
    }

    y += 5
  }

  const pdfBuffer = doc.output("arraybuffer")
  const blob = new Blob([pdfBuffer], { type: "application/pdf" })

  const fileName = `${resume.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-${Date.now()}.pdf`
  const uploadedBlob = await put(fileName, blob, {
    access: "public",
    contentType: "application/pdf",
  })

  return uploadedBlob
}
