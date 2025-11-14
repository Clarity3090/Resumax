"use client"

import { useEffect, useState } from "react"
import { useRouter } from 'next/navigation'

export default function AnalyzingCoverLetterPage() {
  const router = useRouter()
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState("Analyzing cover letter...")

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev
        return prev + Math.random() * 15
      })
    }, 500)

    const analysisSteps = [
      { message: "Reading cover letter content...", delay: 1000 },
      { message: "Analyzing tone and structure...", delay: 2000 },
      { message: "Evaluating job match...", delay: 3000 },
      { message: "Generating insights...", delay: 4000 },
      { message: "Finalizing analysis...", delay: 5000 },
    ]

    analysisSteps.forEach((step) => {
      setTimeout(() => {
        setStatus(step.message)
      }, step.delay)
    })

    setTimeout(() => {
      clearInterval(progressInterval)
      setProgress(100)
      setStatus("Analysis complete!")
      setTimeout(() => {
        router.push("/dashboard")
      }, 800)
    }, 6000)

    return () => clearInterval(progressInterval)
  }, [router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
      <div className="w-full max-w-md space-y-8 p-8">
        <div className="relative flex h-40 items-center justify-center">
          <div className="absolute" style={{ perspective: "1000px" }}>
            <div className="animate-cube-float-1 relative" style={{ transformStyle: "preserve-3d" }}>
              <div className="cube-face cube-front"></div>
              <div className="cube-face cube-back"></div>
              <div className="cube-face cube-right"></div>
              <div className="cube-face cube-left"></div>
              <div className="cube-face cube-top"></div>
              <div className="cube-face cube-bottom"></div>
            </div>
          </div>

          <div className="absolute" style={{ perspective: "1000px" }}>
            <div className="animate-cube-float-2 relative" style={{ transformStyle: "preserve-3d" }}>
              <div className="cube-face cube-front"></div>
              <div className="cube-face cube-back"></div>
              <div className="cube-face cube-right"></div>
              <div className="cube-face cube-left"></div>
              <div className="cube-face cube-top"></div>
              <div className="cube-face cube-bottom"></div>
            </div>
          </div>

          <div className="absolute" style={{ perspective: "1000px" }}>
            <div className="animate-cube-float-3 relative" style={{ transformStyle: "preserve-3d" }}>
              <div className="cube-face cube-front"></div>
              <div className="cube-face cube-back"></div>
              <div className="cube-face cube-right"></div>
              <div className="cube-face cube-left"></div>
              <div className="cube-face cube-top"></div>
              <div className="cube-face cube-bottom"></div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">{status}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Our AI is reviewing your cover letter...</p>
        </div>

        <div className="space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full bg-primary transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-center text-xs text-muted-foreground">{Math.round(progress)}%</p>
        </div>
      </div>
    </div>
  )
}
