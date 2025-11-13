"use server"

import { createClient } from "@/lib/supabase/server"

export async function updateProfile(userId: string, updates: { full_name?: string }) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || user.id !== userId) {
      return { success: false, error: "Unauthorized" }
    }

    const { error } = await supabase.from("profiles").update(updates).eq("id", userId)

    if (error) {
      throw error
    }

    return { success: true }
  } catch (error) {
    console.error("[RM] Update profile error:", error)
    return { success: false, error: "Failed to update profile" }
  }
}
