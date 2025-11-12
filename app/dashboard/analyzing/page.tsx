"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { analyzeResume } from "@/app/actions/analyze"

export default function AnalyzingPage() {
  const router = useRouter()
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState("Uploading resume...")

  useEffect(() => {
    async function runAnalysis() {
      try {
        console.log("[RM] Starting analysis process")
        const fileName = sessionStorage.getItem("resume-file-name")
        const fileData = sessionStorage.getItem("resume-file-data")
        const userId = sessionStorage.getItem("resume-user-id")
        const jobTitle = sessionStorage.getItem("resume-job-title")
        const yearsExperience = sessionStorage.getItem("resume-years-experience")

        console.log("[RM] Session data:", { fileName, hasFileData: !!fileData, userId, jobTitle, yearsExperience })

        if (!fileName || !fileData || !userId || !jobTitle || !yearsExperience) {
          console.error("[RM] Missing session data")
          router.push("/dashboard")
          return
        }

        const progressInterval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 90) return prev
            return prev + Math.random() * 15
          })
        }, 500)

        console.log("[RM] Converting data URL to file")
        const response = await fetch(fileData)
        const blob = await response.blob()
        const file = new File([blob], fileName, { type: blob.type })
        console.log("[RM] File created:", { name: file.name, size: file.size, type: file.type })

        setStatus("Extracting text from resume...")
        await new Promise((resolve) => setTimeout(resolve, 1000))

        setStatus("Analyzing with AI...")
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const formData = new FormData()
        formData.append("file", file)
        formData.append("userId", userId)
        formData.append("jobTitle", jobTitle)
        formData.append("yearsExperience", yearsExperience)

        console.log("[RM] Calling analyzeResume action")
        setStatus("Generating insights...")
        const result = await analyzeResume(formData)

        console.log("[RM] Analysis result:", result)

        clearInterval(progressInterval)
        setProgress(100)

        sessionStorage.removeItem("resume-file-name")
        sessionStorage.removeItem("resume-file-data")
        sessionStorage.removeItem("resume-user-id")
        sessionStorage.removeItem("resume-job-title")
        sessionStorage.removeItem("resume-years-experience")

        if (result.success) {
          console.log("[RM] Analysis successful, redirecting to:", result.resumeId)
          setStatus("Analysis complete!")
          await new Promise((resolve) => setTimeout(resolve, 800))
          router.push(`/dashboard/resume/${result.resumeId}`)
        } else {
          console.error("[RM] Analysis failed:", result.error)
          setStatus("Analysis failed")
          await new Promise((resolve) => setTimeout(resolve, 1500))
          router.push("/dashboard?error=" + encodeURIComponent(result.error || "Unknown error"))
        }
      } catch (error) {
        console.error("[RM] Analysis error:", error)
        router.push("/dashboard?error=Analysis failed. Please try again.")
      }
    }

    runAnalysis()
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
          <p className="mt-2 text-sm text-muted-foreground">This may take a moment...</p>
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
