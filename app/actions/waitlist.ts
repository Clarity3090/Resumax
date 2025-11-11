"use server"

import { createClient } from "@/lib/supabase/server"

export async function joinWaitlist(email: string) {
  try {
    const supabase = await createClient()

    const { error } = await supabase.from("waitlist").insert({ email })

    if (error) {
      if (error.code === "23505") {
        // Unique constraint violation
        return { success: false, error: "This email is already on the waitlist!" }
      }
      throw error
    }

    return { success: true }
  } catch (error) {
    console.error("[v0] Waitlist join error:", error)
    return { success: false, error: "Failed to join waitlist. Please try again." }
  }
}
