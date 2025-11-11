import { createClient } from "@/lib/supabase/client"

export async function signInWithGoogle() {
  const supabase = createClient()
  const redirectUrl = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/auth/callback`

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectUrl,
      scopes: "email profile",
      queryParams: {
        prompt: "consent",
      },
    },
  })

  if (error) {
    console.error("[RM] Google OAuth error:", error)
    throw error
  }

  return data
}

export async function signInWithGitHub() {
  const supabase = createClient()
  const redirectUrl = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/auth/callback`

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo: redirectUrl,
      scopes: "user:email",
    },
  })

  if (error) {
    console.error("[RM] GitHub OAuth error:", error)
    throw error
  }

  return data
}
