"use server"

import { createClient } from "@/lib/supabase/server"

export async function deleteResume(resumeId: string) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "Not authenticated" }
    }

    // Verify ownership before deleting
    const { error } = await supabase.from("resumes").delete().eq("id", resumeId).eq("user_id", user.id)

    if (error) {
      throw error
    }

    return { success: true }
  } catch (error) {
    console.error("[v0] Delete resume error:", error)
    return { success: false, error: "Failed to delete resume" }
  }
}
