"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sparkles, Mail } from "lucide-react"
import { joinWaitlist } from "@/app/actions/waitlist"

export function WaitlistSection() {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus("loading")
    setMessage("")

    const result = await joinWaitlist(email)

    if (result.success) {
      setStatus("success")
      setMessage("You've been added to the waitlist! We'll notify you when we launch.")
      setEmail("")
    } else {
      setStatus("error")
      setMessage(result.error || "Something went wrong. Please try again.")
    }

    setTimeout(() => {
      setStatus("idle")
      setMessage("")
    }, 5000)
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-2xl text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4 text-accent" />
          <span>Coming Soon</span>
        </div>

        <h1 className="text-balance text-5xl font-bold tracking-tight text-foreground sm:text-7xl">ResumeMaximizer</h1>

        <p className="mt-6 text-pretty text-lg leading-8 text-muted-foreground">
          AI-powered resume optimization is coming soon. Join the waitlist to be the first to know when we launch and
          get exclusive early access benefits.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 mx-auto max-w-md">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10"
                disabled={status === "loading"}
              />
            </div>
            <Button type="submit" disabled={status === "loading"}>
              {status === "loading" ? "Joining..." : "Join Waitlist"}
            </Button>
          </div>

          {message && (
            <p className={`mt-4 text-sm ${status === "success" ? "text-accent" : "text-destructive"}`}>{message}</p>
          )}
        </form>

        <div className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-accent" />
            <span>Free Trial</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-accent" />
            <span>No Credit Card</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-accent" />
            <span>Early Access</span>
          </div>
        </div>
      </div>
    </div>
  )
}
