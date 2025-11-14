"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Upload, FileText, X, Sparkles, Download } from 'lucide-react'
import Link from "next/link"
import { useRouter } from 'next/navigation'
import { analyzeCoverLetter, fixCoverLetter } from "@/app/actions/cover-letter"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface CoverLetterUploaderProps {
  userId: string
  subscriptionTier: string
}

export function CoverLetterUploader({ userId, subscriptionTier }: CoverLetterUploaderProps) {
  const [file, setFile] = useState<File | null>(null)
  const [jobTitle, setJobTitle] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const [fixedText, setFixedText] = useState<string | null>(null)
  const { toast } = useToast()
  const router = useRouter()

  const isPremium = subscriptionTier?.toLowerCase() === "premium"

  console.log("[RM] Cover Letter Uploader - isPremium:", isPremium, "tier:", subscriptionTier)

  async function handleFileSelect(selectedFile: File) {
    setFile(selectedFile)
    setAnalysis(null)
    setFixedText(null)
  }

  function clearFile() {
    setFile(null)
    setAnalysis(null)
    setFixedText(null)
  }

  async function extractTextFromFile(file: File): Promise<string> {
    console.log("[RM] Extracting text from file type:", file.type)
    
    if (file.type === "application/pdf") {
      // For PDFs, use blob storage and server-side extraction
      return extractPDFText(file)
    }
    
    // For text files, read directly
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        resolve(text)
      }
      reader.onerror = reject
      reader.readAsText(file)
    })
  }

  async function extractPDFText(file: File): Promise<string> {
    try {
      // Upload to blob storage temporarily
      const formData = new FormData()
      formData.append("file", file)
      
      const response = await fetch("/api/extract-pdf", {
        method: "POST",
        body: formData,
      })
      
      if (!response.ok) {
        throw new Error("Failed to extract PDF text")
      }
      
      const data = await response.json()
      console.log("[RM] Extracted PDF text length:", data.text?.length)
      return data.text || ""
    } catch (error) {
      console.error("[RM] PDF extraction error:", error)
      throw new Error("Failed to extract text from PDF. Please try a text file instead.")
    }
  }

  async function handleReview() {
    if (!file) return
    if (!isPremium) {
      toast({ title: "Premium subscription required", variant: "destructive" })
      return
    }

    setIsAnalyzing(true)
    router.push("/dashboard/analyzing-cover-letter")
    
    try {
      const text = await extractTextFromFile(file)
      const result = await analyzeCoverLetter(userId, text, jobTitle || undefined)

      if (result.error) {
        toast({ title: "Analysis failed", description: result.error, variant: "destructive" })
        router.push("/dashboard")
      } else {
        setAnalysis(result.data)
        toast({ title: "Analysis complete!" })
        router.push("/dashboard")
      }
    } catch (error) {
      toast({ title: "Failed to analyze cover letter", variant: "destructive" })
      router.push("/dashboard")
    } finally {
      setIsAnalyzing(false)
    }
  }

  async function handleFix() {
    if (!file) return
    if (!isPremium) {
      toast({ title: "Premium subscription required", variant: "destructive" })
      return
    }

    setIsAnalyzing(true)
    router.push("/dashboard/analyzing-cover-letter")
    
    try {
      const text = await extractTextFromFile(file)
      const result = await fixCoverLetter(userId, text, jobTitle || undefined)

      if (result.error) {
        toast({ title: "Fix failed", description: result.error, variant: "destructive" })
        router.push("/dashboard")
      } else {
        setFixedText(result.data?.fixedText || null)
        toast({ title: "Cover letter optimized!" })
        router.push("/dashboard")
      }
    } catch (error) {
      toast({ title: "Failed to fix cover letter", variant: "destructive" })
      router.push("/dashboard")
    } finally {
      setIsAnalyzing(false)
    }
  }

  function downloadFixedLetter() {
    if (!fixedText) return
    const blob = new Blob([fixedText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "optimized-cover-letter.txt"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-lg border border-border bg-card p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-2">
        <Sparkles className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">AI-Powered Cover Letter Tools</h2>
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
              <span>AI-powered cover letter review with detailed scoring</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>Automatically rewrite and optimize weak sections</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>Match your cover letter to specific job descriptions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>Get tone and impact analysis</span>
            </li>
          </ul>
          <Button className="w-full" asChild>
            <Link href="/dashboard/upgrade">Upgrade to Premium</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="job-title-cl">Target Job Title (Optional)</Label>
            <Input
              id="job-title-cl"
              placeholder="e.g., Senior Software Engineer"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>

          {!file ? (
            <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/30 p-16 hover:border-primary/50 hover:bg-secondary/50 transition-colors">
              <label htmlFor="cover-letter-upload" className="flex cursor-pointer flex-col items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-3">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <span className="text-base font-semibold text-foreground">Upload your cover letter</span>
                <span className="text-sm text-muted-foreground">TXT, PDF, DOC, or DOCX</span>
                <input
                  id="cover-letter-upload"
                  type="file"
                  accept=".txt,.pdf,.doc,.docx"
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
                  {isAnalyzing ? "Analyzing..." : "Analyze Cover Letter"}
                </Button>
                <Button onClick={handleFix} disabled={isAnalyzing} className="h-11 text-base font-semibold">
                  {isAnalyzing ? "Optimizing..." : "Optimize Cover Letter"}
                </Button>
              </div>
            </div>
          )}

          {analysis && (
            <Card className="border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Analysis Results</span>
                  <span className="text-2xl font-bold text-primary">{analysis.score}/100</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2 text-green-600">Strengths:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {analysis.strengths?.map((s: string, i: number) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-orange-600">Areas to Improve:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {analysis.weaknesses?.map((w: string, i: number) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
                {analysis.improvements && (
                  <div>
                    <h4 className="font-semibold mb-2">Specific Improvements:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {analysis.improvements?.map((imp: string, i: number) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {fixedText && (
            <Card className="border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Optimized Cover Letter</span>
                  <Button onClick={downloadFixedLetter} size="sm" variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-wrap rounded-lg bg-secondary/30 p-4 text-sm max-h-96 overflow-y-auto">
                  {fixedText}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
