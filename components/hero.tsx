"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Star, Users, TrendingUp, Volume2 } from 'lucide-react'
import { useState } from 'react'

export function Hero() {
  const [isPlaying, setIsPlaying] = useState(false)

  const playPronunciation = () => {
    if ('speechSynthesis' in window) {
      setIsPlaying(true)
      const utterance = new SpeechSynthesisUtterance('ray-zoo-max')
      utterance.rate = 0.8
      utterance.pitch = 1
      utterance.onend = () => setIsPlaying(false)
      window.speechSynthesis.speak(utterance)
    }
  }

  return (
    <section className="relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-20 lg:py-32 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-balance text-5xl sm:text-6xl lg:text-8xl font-bold tracking-tight text-foreground mb-4 sm:mb-6 animate-fadeInUp">
            Resumax
          </h1>

          <div className="flex items-center justify-center gap-2 mb-2">
            <p className="text-sm sm:text-base text-muted-foreground">
              /ˈreɪzjuːmæks/ (ray-zoo-max)
            </p>
            <button
              onClick={playPronunciation}
              disabled={isPlaying}
              className="p-1.5 rounded-full hover:bg-accent/20 transition-all duration-200 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Play pronunciation"
            >
              <Volume2 className={`h-4 w-4 text-primary ${isPlaying ? 'animate-pulse' : ''}`} />
            </button>
          </div>

          <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mb-3 sm:mb-4 animate-fadeInUp max-w-2xl mx-auto px-4">
            Beat applicant tracking systems with AI-powered resume optimization. Get instant feedback, keyword
            suggestions, and actionable improvements that help you stand out.
          </p>

          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 animate-fadeInUp px-4">
            <Button size="lg" className="gap-2 h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg w-full sm:w-auto transition-all duration-300 hover:scale-105 hover:shadow-lg" asChild>
              <Link href="/auth/signup">
                Get Started Free
                <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg bg-transparent w-full sm:w-auto transition-all duration-300 hover:scale-105 hover:bg-accent/10" asChild>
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

          <div className="mt-10 sm:mt-12 grid grid-cols-3 gap-4 sm:gap-6 animate-fadeInUp px-4">
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-0.5 text-yellow-500 h-5 sm:h-7 mb-1">
                <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-current" />
                <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-current" />
                <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-current" />
                <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-current" />
                <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-current" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-foreground">4.9/5</p>
              <p className="text-xs sm:text-sm text-muted-foreground">User Rating</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <Users className="h-5 w-5 sm:h-7 sm:w-7 text-primary mb-1" />
              <p className="text-xl sm:text-2xl font-bold text-foreground">50K+</p>
              <p className="text-xs sm:text-sm text-muted-foreground">Resumes Analyzed</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <TrendingUp className="h-5 w-5 sm:h-7 sm:w-7 text-accent mb-1" />
              <p className="text-xl sm:text-2xl font-bold text-foreground">85%</p>
              <p className="text-xs sm:text-sm text-muted-foreground">Higher Response</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
