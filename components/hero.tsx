"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Star, Users, TrendingUp } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]" />

      <div className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8 lg:py-40">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-balance text-6xl font-bold tracking-tight text-foreground sm:text-7xl lg:text-8xl mb-6 animate-fadeInUp">
            Resumax
          </h1>

          <p className="text-2xl sm:text-3xl font-bold text-foreground mb-4 animate-fadeInUp">
            Land Your Dream Job Faster
          </p>

          <p className="mt-6 text-lg leading-8 text-muted-foreground animate-fadeInUp max-w-2xl mx-auto">
            Beat applicant tracking systems with AI-powered resume optimization. Get instant feedback, keyword
            suggestions, and actionable improvements that help you stand out.
          </p>

          <div className="mt-10 flex items-center justify-center gap-4 animate-fadeInUp">
            <Button size="lg" className="gap-2 h-14 px-8 text-lg" asChild>
              <Link href="/auth/signup">
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg bg-transparent" asChild>
              <a
                href="#pricing"
                onClick={(e) => {
                  e.preventDefault()
                  document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })
                }}
              >
                View Pricing
              </a>
            </Button>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-8 animate-fadeInUp">
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1 text-yellow-500 mb-2">
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
              </div>
              <p className="text-2xl font-bold text-foreground">4.9/5</p>
              <p className="text-sm text-muted-foreground">User Rating</p>
            </div>

            <div className="flex flex-col items-center">
              <Users className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold text-foreground">50K+</p>
              <p className="text-sm text-muted-foreground">Resumes Analyzed</p>
            </div>

            <div className="flex flex-col items-center">
              <TrendingUp className="h-8 w-8 text-accent mb-2" />
              <p className="text-2xl font-bold text-foreground">85%</p>
              <p className="text-sm text-muted-foreground">Higher Response Rate</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
