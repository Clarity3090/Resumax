"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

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
