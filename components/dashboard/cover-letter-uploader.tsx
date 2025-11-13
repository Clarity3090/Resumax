"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Upload, FileText, X, Sparkles } from "lucide-react"
import Link from "next/link"

interface CoverLetterUploaderProps {
  userId: string
  subscriptionTier: string
}

export function CoverLetterUploader({ userId, subscriptionTier }: CoverLetterUploaderProps) {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const isPremium = subscriptionTier === "premium" || subscriptionTier === "PREMIUM"

  function handleFileSelect(selectedFile: File) {
    setFile(selectedFile)
    setError("")
  }

  function clearFile() {
    setFile(null)
  }

  async function handleReview() {
    if (!file) return
    if (!isPremium) return

    setIsAnalyzing(true)
    // TODO: Implement cover letter review logic
    console.log("[RM] Reviewing cover letter:", file.name)

    // Placeholder for now
    setTimeout(() => {
      setIsAnalyzing(false)
      setError("Cover letter review functionality coming soon! We'll analyze tone, content, and job fit.")
    }, 2000)
  }

  async function handleFix() {
    if (!file) return
    if (!isPremium) return

    setIsAnalyzing(true)
    // TODO: Implement cover letter fix logic
    console.log("[RM] Fixing cover letter:", file.name)

    // Placeholder for now
    setTimeout(() => {
      setIsAnalyzing(false)
      setError("Cover letter fix functionality coming soon! We'll rewrite weak sections and optimize for impact.")
    }, 2000)
  }

  return (
    <div className="rounded-lg border border-border bg-card p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-2">
        <Sparkles className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">Cover Letter Tools</h2>
        {!isPremium && (
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Premium Only</span>
        )}
      </div>
      <p className="mt-2 text-muted-foreground">Get AI-powered analysis and improvements for your cover letters</p>

      {!isPremium ? (
        <div className="mt-6 rounded-lg border border-primary/30 bg-primary/5 p-6">
          <h3 className="font-semibold text-foreground mb-3">Unlock Premium Cover Letter Tools</h3>
          <ul className="space-y-2 mb-4 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>AI-powered cover letter review with scoring</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>Automatically fix weak sections and improve impact</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>Match your cover letter to specific job descriptions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>Get personalized suggestions based on industry</span>
            </li>
          </ul>
          <Button className="w-full" asChild>
            <Link href="/dashboard/upgrade">Upgrade to Premium</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {!file ? (
            <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/30 p-16 hover:border-primary/50 hover:bg-secondary/50 transition-colors">
              <label htmlFor="cover-letter-upload" className="flex cursor-pointer flex-col items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-3">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <span className="text-base font-semibold text-foreground">Upload your cover letter</span>
                <span className="text-sm text-muted-foreground">PDF, DOC, or DOCX (max 5MB)</span>
                <input
                  id="cover-letter-upload"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const selectedFile = e.target.files?.[0]
                    if (selectedFile) handleFileSelect(selectedFile)
                  }}
                  className="sr-only"
                />
              </label>
            </div>
          ) : (
            <div className="space-y-4">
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

              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={handleReview}
                  disabled={isAnalyzing}
                  variant="outline"
                  className="h-11 text-base font-semibold bg-transparent"
                >
                  {isAnalyzing ? "Reviewing..." : "Review Cover Letter"}
                </Button>
                <Button onClick={handleFix} disabled={isAnalyzing} className="h-11 text-base font-semibold">
                  {isAnalyzing ? "Fixing..." : "Fix Cover Letter"}
                </Button>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-primary/30 bg-primary/10 p-4 text-sm text-foreground">{error}</div>
          )}
        </div>
      )}
    </div>
  )
}
