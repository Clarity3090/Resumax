"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Upload, FileText, X } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { JobInputDialog } from "./job-input-dialog"

interface ResumeUploaderProps {
  userId: string
  creditsRemaining: number
  subscriptionTier: string
}

export function ResumeUploader({ userId, creditsRemaining, subscriptionTier }: ResumeUploaderProps) {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [showJobDialog, setShowJobDialog] = useState(false)

  function handleFileSelect(selectedFile: File) {
    setFile(selectedFile)
    setError("")

    if (selectedFile.type === "application/pdf") {
      const url = URL.createObjectURL(selectedFile)
      setPdfUrl(url)
    } else {
      setPdfUrl(null)
    }
  }

  function clearFile() {
    setFile(null)
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl)
      setPdfUrl(null)
    }
  }

  function handleAnalyze() {
    if (!file) return

    if (creditsRemaining === 0 && subscriptionTier === "free") {
      setError("You've used all your free credits. Please upgrade to continue.")
      return
    }

    // Show job input dialog
    setShowJobDialog(true)
  }

  function handleJobSubmit(jobTitle: string, yearsExperience: number) {
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      sessionStorage.setItem("resume-file-name", file.name)
      sessionStorage.setItem("resume-file-data", reader.result as string)
      sessionStorage.setItem("resume-user-id", userId)
      sessionStorage.setItem("resume-job-title", jobTitle)
      sessionStorage.setItem("resume-years-experience", yearsExperience.toString())

      router.push("/dashboard/analyzing")
    }
    reader.readAsDataURL(file)
    setShowJobDialog(false)
  }

  const hasCredits = creditsRemaining > 0 || creditsRemaining === -1

  return (
    <>
      <div className="rounded-lg border border-border bg-card p-8 shadow-sm">
        <h2 className="text-2xl font-bold text-foreground">Upload Resume</h2>
        <p className="mt-2 text-muted-foreground">
          Upload your resume in PDF, DOC, or DOCX format to get an instant ATS score
        </p>

        <div className="mt-8 space-y-4">
          {file && pdfUrl ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={clearFile}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div
                className="relative rounded-lg border-2 border-primary/20 bg-secondary/30 overflow-hidden"
                style={{ height: "600px" }}
              >
                <iframe src={pdfUrl} className="w-full h-full" title="Resume Preview" />
                <div className="absolute top-4 right-4 rounded-lg bg-primary/90 px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                  Preview
                </div>
              </div>
            </div>
          ) : !file ? (
            <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/30 p-16 hover:border-primary/50 hover:bg-secondary/50 transition-colors">
              <label htmlFor="resume-upload" className="flex cursor-pointer flex-col items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-3">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <span className="text-base font-semibold text-foreground">Click to upload or drag and drop</span>
                <span className="text-sm text-muted-foreground">PDF, DOC, or DOCX (max 5MB)</span>
                <input
                  id="resume-upload"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const selectedFile = e.target.files?.[0]
                    if (selectedFile) handleFileSelect(selectedFile)
                  }}
                  className="sr-only"
                  disabled={!hasCredits}
                />
              </label>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={clearFile}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              {error}
            </div>
          )}

          {!hasCredits && subscriptionTier === "free" && (
            <div className="rounded-lg border border-primary/30 bg-primary/10 p-4">
              <p className="text-sm text-foreground">
                You've used all your free credits.{" "}
                <Link href="/dashboard/upgrade" className="font-semibold text-primary hover:underline">
                  Upgrade your plan
                </Link>{" "}
                to continue analyzing resumes.
              </p>
            </div>
          )}

          <Button
            onClick={handleAnalyze}
            disabled={!file || !hasCredits}
            className="w-full h-11 text-base font-semibold"
          >
            Analyze Resume
          </Button>
        </div>
      </div>

      <JobInputDialog open={showJobDialog} onSubmit={handleJobSubmit} onCancel={() => setShowJobDialog(false)} />
    </>
  )
}
