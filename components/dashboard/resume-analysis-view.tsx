"use client"

import { TrendingUp, AlertCircle, Tag, Lightbulb, LinkedinIcon, Mail, Download, Wand2, Briefcase, Zap, ShieldAlert } from 'lucide-react'
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { fixResume } from "@/app/actions/fix-resume"
import { useRouter } from 'next/navigation'
import { TemplateViewer } from "@/components/dashboard/template-viewer"
import { getTemplatesForJob } from "@/lib/resume-templates"

interface ResumeAnalysisViewProps {
  resume: {
    id: string
    user_id: string
    file_name: string
    file_url: string
    ats_score: number | null
    analysis: any
    suggestions: any
    created_at: string
    fixed_content?: string
    fixed_url?: string
    target_job_title?: string
    years_experience?: number
    overall_score?: number
  }
}

export function ResumeAnalysisView({ resume }: ResumeAnalysisViewProps) {
  const atsScore = resume.ats_score ?? 0
  const contentScore = resume.analysis?.content_score ?? 0
  const jobMatchScore = resume.analysis?.job_match_score ?? 0
  const educationScore = resume.analysis?.education_score ?? 0
  const overallScore =
    resume.overall_score ?? Math.round((atsScore + contentScore + jobMatchScore + educationScore) / 4)

  const analysis = resume.analysis ?? {}
  const suggestions = resume.suggestions ?? {}
  const tier = analysis.tier || "free"
  const [isFixing, setIsFixing] = useState(false)
  const [fixError, setFixError] = useState("")
  const router = useRouter()

  const improvements = analysis.improvements || []
  const targetJob = resume.target_job_title || "Target Position"
  const yearsExperience = resume.years_experience || 0

  const relevantTemplates = tier === "premium" ? getTemplatesForJob(targetJob, tier) : []

  const handleFixResume = async () => {
    setIsFixing(true)
    setFixError("")

    const result = await fixResume(resume.id, resume.user_id)

    if (result.success) {
      router.refresh()
    } else {
      setFixError(result.error || "Failed to fix resume")
    }

    setIsFixing(false)
  }

  const handleDownloadFixed = async () => {
    if (!resume.fixed_url) {
      if (!resume.fixed_content) return

      const blob = new Blob([resume.fixed_content], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${resume.file_name.replace(/\.[^/.]+$/, "")}-optimized.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      return
    }

    try {
      const response = await fetch(resume.fixed_url)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${resume.file_name.replace(/\.[^/.]+$/, "")}-optimized.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("[RM] Failed to download PDF:", error)
      // Fallback to text download
      if (resume.fixed_content) {
        const blob = new Blob([resume.fixed_content], { type: "text/plain" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `${resume.file_name.replace(/\.[^/.]+$/, "")}-optimized.txt`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Resume Preview */}
      <div className="lg:col-span-1 space-y-4">
        <div className="sticky top-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-card-foreground">Resume Preview</h2>
            {resume.fixed_content && (
              <Button size="sm" variant="outline" onClick={handleDownloadFixed}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            )}
          </div>
          <div className="relative rounded-lg border border-border bg-card shadow-sm overflow-hidden">
            <iframe
              src={`${resume.file_url}#view=FitH`}
              className="w-full h-[600px] rounded border-0"
              title="Resume PDF"
            />
          </div>
          <p className="mt-3 text-xs text-muted-foreground text-center">
            Yellow highlights indicate areas needing improvement
          </p>
          {!resume.fixed_content && (
            <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-4">
              <div className="flex items-start gap-3">
                <Wand2 className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-sm text-foreground mb-1">AI Auto-Fix</h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    Let AI automatically optimize your resume for 1 credit
                  </p>
                  <Button onClick={handleFixResume} disabled={isFixing} size="sm" className="w-full">
                    {isFixing ? "Optimizing Resume..." : "Fix Resume (1 Credit)"}
                  </Button>
                  {fixError && <p className="text-xs text-red-600 mt-2">{fixError}</p>}
                </div>
              </div>
            </div>
          )}
          {resume.fixed_content && (
            <div className="mt-4 rounded-lg border border-green-500/30 bg-green-500/5 p-4">
              <div className="flex items-start gap-3">
                <Wand2 className="h-5 w-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-sm text-foreground mb-1">Optimized Resume Ready</h3>
                  <p className="text-xs text-muted-foreground mb-3">Your ATS-optimized resume is ready to download</p>
                  <Button size="sm" variant="outline" className="w-full bg-transparent" onClick={handleDownloadFixed}>
                    <Download className="h-4 w-4 mr-2" />
                    Download Optimized Resume
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Analysis Results */}
      <div className="lg:col-span-2 space-y-8 animate-fade-in-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{resume.file_name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Analyzed on {new Date(resume.created_at).toLocaleDateString()} • {tier.toUpperCase()} Plan
            </p>
            <p className="mt-1 text-sm font-medium text-primary">
              Target Role: {targetJob} ({yearsExperience} years experience)
            </p>
          </div>
        </div>

        {/* Comprehensive Scoring Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Overall Score - Largest */}
          <div className="sm:col-span-2 rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overall Score</p>
                <p className="mt-2 text-4xl font-bold text-foreground">{overallScore}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {overallScore >= 80 ? "Excellent" : overallScore >= 60 ? "Good" : "Needs Work"}
                </p>
              </div>
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-full border-4 ${
                  overallScore >= 80 ? "border-green-500" : overallScore >= 60 ? "border-yellow-500" : "border-red-500"
                }`}
              >
                <TrendingUp className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
          </div>

          {/* ATS Score */}
          <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground">ATS Compatibility</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{atsScore}</p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full transition-all ${atsScore >= 70 ? "bg-green-500" : atsScore >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                style={{ width: `${atsScore}%` }}
              />
            </div>
          </div>

          {/* Content Score */}
          <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground">Content Quality</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{contentScore}</p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full transition-all ${contentScore >= 70 ? "bg-green-500" : contentScore >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                style={{ width: `${contentScore}%` }}
              />
            </div>
          </div>

          {/* Job Match Score */}
          <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground">Job Match</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{jobMatchScore}</p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full transition-all ${jobMatchScore >= 70 ? "bg-green-500" : jobMatchScore >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                style={{ width: `${jobMatchScore}%` }}
              />
            </div>
          </div>

          {/* Education Score */}
          <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <p className="text-xs font-medium text-muted-foreground">Education Relevance</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{educationScore}</p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full transition-all ${educationScore >= 70 ? "bg-green-500" : educationScore >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                style={{ width: `${educationScore}%` }}
              />
            </div>
          </div>
        </div>

        {tier === "premium" && relevantTemplates.length > 0 && (
          <TemplateViewer jobTitle={targetJob} userTier={tier} templates={relevantTemplates} />
        )}

        {/* Job Match Analysis Section */}
        {suggestions.job_match_analysis && (
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-card-foreground">Job Match Analysis</h3>
            </div>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{suggestions.job_match_analysis}</p>
          </div>
        )}

        {/* Strengths */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-semibold text-card-foreground">Key Strengths</h3>
          </div>
          <ul className="mt-4 space-y-3">
            {(analysis.strengths || []).map((strength: string, i: number) => (
              <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-green-600" />
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-card-foreground">Areas for Improvement</h3>
          </div>
          <ul className="mt-4 space-y-3">
            {improvements.map((improvement: string, i: number) => (
              <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-orange-600" />
                <span>{improvement}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Keywords */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Tag className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold text-card-foreground">
              Recommended Keywords {tier === "premium" && "(Advanced)"}
            </h3>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Add these keywords to increase your ATS match rate and get noticed by recruiters
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(suggestions.keywords || []).map((keyword: string, i: number) => (
              <span
                key={i}
                className="rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>

        {/* Quick Wins */}
        {suggestions.quick_wins?.length > 0 && (
          <div className="rounded-lg border border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900 p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-green-600" />
              <h3 className="text-lg font-semibold text-card-foreground">Quick Wins</h3>
              <span className="rounded-full bg-green-100 dark:bg-green-900 px-2 py-0.5 text-xs font-semibold text-green-700 dark:text-green-300">Easy Fixes</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Do these today — each takes under 5 minutes</p>
            <ul className="mt-4 space-y-2">
              {suggestions.quick_wins.map((win: string, i: number) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-green-500" />
                  <span>{win}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Red Flags - Premium only */}
        {tier === "premium" && suggestions.red_flags?.length > 0 && (
          <div className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900 p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-600" />
              <h3 className="text-lg font-semibold text-card-foreground">Red Flags</h3>
              <span className="rounded-full bg-purple-600/10 px-2 py-0.5 text-xs font-semibold text-purple-600">PREMIUM</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">These items could raise concerns with recruiters</p>
            <ul className="mt-4 space-y-2">
              {suggestions.red_flags.map((flag: string, i: number) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* PRO: Industry Tips */}
        {(tier === "pro" || tier === "premium") && suggestions.industry_tips?.length > 0 && (
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-600" />
              <h3 className="text-lg font-semibold text-card-foreground">Industry-Specific Tips</h3>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">PRO</span>
            </div>
            <ul className="mt-4 space-y-3">
              {suggestions.industry_tips.map((tip: string, i: number) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-yellow-600" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* PREMIUM: Cover Letter Tips */}
        {tier === "premium" && suggestions.cover_letter_tips?.length > 0 && (
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-card-foreground">Cover Letter Optimization</h3>
              <span className="rounded-full bg-purple-600/10 px-2 py-0.5 text-xs font-semibold text-purple-600">
                PREMIUM
              </span>
            </div>
            <ul className="mt-4 space-y-3">
              {suggestions.cover_letter_tips.map((tip: string, i: number) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* PREMIUM: LinkedIn Tips */}
        {tier === "premium" && suggestions.linkedin_tips?.length > 0 && (
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <LinkedinIcon className="h-5 w-5 text-blue-700" />
              <h3 className="text-lg font-semibold text-card-foreground">LinkedIn Profile Enhancement</h3>
              <span className="rounded-full bg-purple-600/10 px-2 py-0.5 text-xs font-semibold text-purple-600">
                PREMIUM
              </span>
            </div>
            <ul className="mt-4 space-y-3">
              {suggestions.linkedin_tips.map((tip: string, i: number) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-700" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Upgrade CTA for non-premium users */}
        {tier !== "premium" && (
          <div className="rounded-lg border border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 p-8 text-center">
            <h3 className="text-xl font-bold text-foreground">Want More Insights?</h3>
            <p className="mt-2 text-muted-foreground">
              {tier === "free"
                ? "Upgrade to PRO or PREMIUM for advanced analysis, industry tips, and more."
                : "Upgrade to PREMIUM for custom templates, cover letter tips, and LinkedIn optimization."}
            </p>
            <Link
              href="/dashboard/upgrade"
              className="mt-4 inline-block rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Upgrade Now
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
