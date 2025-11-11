"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import { OAuthButtons } from "@/components/auth/oauth-buttons"
import { Mail } from "lucide-react"

export function SignupForm() {
  const router = useRouter()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showEmailVerification, setShowEmailVerification] = useState(false)
  const [verificationEmail, setVerificationEmail] = useState("")
  const [resendLoading, setResendLoading] = useState(false)
  const [resendMessage, setResendMessage] = useState("")

  function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (!validateEmail(email)) {
      setError("Please enter a valid email address")
      setLoading(false)
      return
    }

    if (!agreedToTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy")
      setLoading(false)
      return
    }

    try {
      const supabase = createClient()

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/auth/callback`,
          data: {
            full_name: fullName,
          },
        },
      })

      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }

      if (data.user && !data.user.identities?.length) {
        setError("An account with this email already exists")
        setLoading(false)
        return
      }

      setShowEmailVerification(true)
      setVerificationEmail(email)
      setLoading(false)
    } catch (err) {
      console.error("[v0] Signup error:", err)
      setError("An unexpected error occurred")
      setLoading(false)
    }
  }

  async function handleResendEmail() {
    setResendLoading(true)
    setResendMessage("")
    try {
      const supabase = createClient()
      await supabase.auth.resend({
        type: "signup",
        email: verificationEmail,
        options: {
          emailRedirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/auth/callback`,
        },
      })
      setResendMessage("Email resent! Check your inbox.")
      setTimeout(() => setResendMessage(""), 3000)
    } catch (err) {
      console.error("[v0] Resend error:", err)
      setResendMessage("Failed to resend. Try again.")
    } finally {
      setResendLoading(false)
    }
  }

  if (showEmailVerification) {
    return (
      <div className="space-y-6 animate-fadeInUp">
        <div className="flex justify-center">
          <div className="rounded-full bg-primary/10 p-4 animate-scaleIn">
            <Mail className="h-8 w-8 text-primary" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <h3 className="font-semibold text-lg text-foreground">Verify your email</h3>
          <p className="text-sm text-muted-foreground">
            We've sent a confirmation link to <span className="font-medium text-foreground">{verificationEmail}</span>
          </p>
        </div>
        <div className="rounded-lg bg-secondary/50 p-4 space-y-2 border border-border/50">
          <p className="text-sm font-medium text-foreground">Next steps:</p>
          <ul className="text-sm text-muted-foreground space-y-1.5 list-disc list-inside">
            <li>Check your email for our verification link</li>
            <li>Click the link to confirm your email</li>
            <li>You'll be redirected to your dashboard</li>
          </ul>
        </div>

        <div className="space-y-3">
          <Button
            type="button"
            onClick={handleResendEmail}
            variant="outline"
            className="w-full transition-all bg-transparent"
            disabled={resendLoading}
          >
            {resendLoading ? "Sending..." : "Resend email"}
          </Button>
          {resendMessage && (
            <p
              className={`text-xs text-center ${resendMessage.includes("resent") ? "text-primary" : "text-destructive"}`}
            >
              {resendMessage}
            </p>
          )}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Didn't receive the email?{" "}
          <button
            onClick={() => {
              setShowEmailVerification(false)
              setEmail("")
              setPassword("")
              setFullName("")
              setAgreedToTerms(false)
              setError("")
            }}
            className="text-primary hover:underline font-medium transition-colors"
          >
            Try a different email
          </button>
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <OAuthButtons />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">Or continue with email</span>
        </div>
      </div>

      <div className="space-y-2 animate-fadeInUp">
        <Label htmlFor="fullName" className="text-sm font-medium">
          Full name
        </Label>
        <Input
          id="fullName"
          type="text"
          placeholder="John Doe"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          disabled={loading}
          className="h-10 transition-all"
        />
      </div>

      <div className="space-y-2 animate-fadeInUp">
        <Label htmlFor="email" className="text-sm font-medium">
          Email address
        </Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
          className="h-10 transition-all"
        />
      </div>

      <div className="space-y-2 animate-fadeInUp">
        <Label htmlFor="password" className="text-sm font-medium">
          Password
        </Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          disabled={loading}
          className="h-10 transition-all"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive animate-fadeInUp">
          {error}
        </div>
      )}

      <div className="animate-fadeInUp">
        <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-secondary/30">
          <input
            id="terms"
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            required
            disabled={loading}
            className="mt-0.5 h-4 w-4 cursor-pointer accent-primary flex-shrink-0"
          />
          <label htmlFor="terms" className="text-xs text-muted-foreground cursor-pointer leading-relaxed">
            I agree to the{" "}
            <a href="/terms" className="text-primary hover:underline font-medium" target="_blank" rel="noreferrer">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="/privacy" className="text-primary hover:underline font-medium" target="_blank" rel="noreferrer">
              Privacy Policy
            </a>
          </label>
        </div>
      </div>

      <Button
        type="submit"
        className="w-full h-10 font-medium transition-all hover:shadow-lg"
        disabled={loading || !agreedToTerms}
      >
        {loading ? "Creating account..." : "Create account"}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <a href="/auth/login" className="text-primary hover:underline font-medium">
          Sign in
        </a>
      </p>
    </form>
  )
}
