"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sparkles, Mail, Rocket, Zap, Star, Clock } from 'lucide-react'
import { joinWaitlist } from "@/app/actions/waitlist"
import Link from "next/link"

export function WaitlistSection() {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = useState("")
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    const launchDate = new Date("2025-01-22T00:00:00").getTime()

    const updateCountdown = () => {
      const now = new Date().getTime()
      const distance = launchDate - now

      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        })
      }
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)
    return () => clearInterval(interval)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus("loading")
    setMessage("")

    const result = await joinWaitlist(email)

    if (result.success) {
      setStatus("success")
      setMessage("🎉 You're in! We'll notify you on January 22nd.")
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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-accent/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-primary/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative flex min-h-screen flex-col items-center justify-center px-6 py-20">
        <div className="w-full max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border-2 border-accent bg-accent/10 px-6 py-2 text-sm font-medium text-accent backdrop-blur-sm animate-fade-in">
            <Rocket className="h-4 w-4" />
            <span>Launching January 22nd, 2025</span>
          </div>

          <h1 className="text-balance text-6xl font-bold tracking-tight sm:text-8xl mb-6 animate-fade-in-up">
            <span className="bg-gradient-to-r from-foreground via-foreground to-accent bg-clip-text text-transparent">
              Resumax is
            </span>
            <br />
            <span className="bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
              Coming Soon
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-pretty text-xl leading-8 text-muted-foreground animate-fade-in-up delay-200">
            The most powerful AI-powered resume optimization platform. Get ready to land more interviews with resumes
            that actually get noticed.
          </p>

          <div className="mt-12 mb-12 flex items-center justify-center gap-4 sm:gap-8 animate-fade-in-up delay-300">
            {[
              { label: "Days", value: timeLeft.days },
              { label: "Hours", value: timeLeft.hours },
              { label: "Minutes", value: timeLeft.minutes },
              { label: "Seconds", value: timeLeft.seconds },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-accent/20 rounded-2xl blur-xl" />
                  <div className="relative bg-card border-2 border-accent/50 rounded-2xl px-6 py-4 sm:px-8 sm:py-6 min-w-[80px] sm:min-w-[100px]">
                    <span className="text-4xl sm:text-6xl font-bold text-accent tabular-nums">
                      {String(item.value).padStart(2, "0")}
                    </span>
                  </div>
                </div>
                <span className="mt-2 text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mx-auto mt-10 max-w-md animate-fade-in-up delay-400">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-14 pl-12 text-base border-2 focus:border-accent"
                  disabled={status === "loading"}
                />
              </div>
              <Button
                type="submit"
                disabled={status === "loading"}
                size="lg"
                className="h-14 px-8 text-base font-semibold shadow-lg shadow-accent/50 hover:shadow-xl hover:shadow-accent/60 transition-all duration-300"
              >
                {status === "loading" ? (
                  <>
                    <Sparkles className="mr-2 h-5 w-5 animate-spin" />
                    Joining...
                  </>
                ) : (
                  <>
                    <Rocket className="mr-2 h-5 w-5" />
                    Join Waitlist
                  </>
                )}
              </Button>
            </div>

            {message && (
              <p
                className={`mt-4 text-sm font-medium animate-fade-in ${status === "success" ? "text-accent" : "text-destructive"}`}
              >
                {message}
              </p>
            )}
          </form>

          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 animate-fade-in-up delay-500">
            {[
              {
                icon: Zap,
                title: "Early Access",
                description: "Be first to experience AI-powered resume optimization",
              },
              {
                icon: Star,
                title: "Exclusive Benefits",
                description: "Special launch discounts for waitlist members",
              },
              {
                icon: Clock,
                title: "Launch Day Priority",
                description: "Skip the queue and start optimizing immediately",
              },
            ].map((benefit) => (
              <div
                key={benefit.title}
                className="group relative overflow-hidden rounded-2xl border-2 border-border bg-card/50 backdrop-blur-sm p-6 transition-all duration-300 hover:border-accent hover:shadow-lg hover:shadow-accent/20 hover:-translate-y-1"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-accent/0 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent group-hover:scale-110 transition-transform duration-300">
                    <benefit.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 flex flex-col items-center gap-6 animate-fade-in-up delay-600">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="flex -space-x-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-8 w-8 rounded-full bg-accent/20 border-2 border-background" />
                ))}
              </div>
              <span className="font-medium">
                Join <span className="text-accent">500+</span> professionals already on the waitlist
              </span>
            </div>

            <Link
              href="/"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 underline underline-offset-4"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
