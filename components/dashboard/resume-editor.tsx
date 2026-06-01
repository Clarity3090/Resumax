"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  ArrowLeft,
  Download,
  Sparkles,
  Wand2,
  GripVertical,
  ChevronUp,
  ChevronDown,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react"
import { updateResume, exportResume } from "@/app/actions/created-resume"
import {
  getAIBulletSuggestions,
  getAISkillsSuggestions,
  getAISummary,
  getResumeATSScore,
  rewriteBulletPoint,
} from "@/app/actions/ai-resume"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { ResumePDFPreview } from "./resume-pdf-preview"
import Link from "next/link"

interface ResumeSection {
  id: string
  type:
    | "summary"
    | "experience"
    | "education"
    | "skills"
    | "projects"
    | "certifications"
    | "languages"
    | "volunteer"
    | "awards"
    | "custom"
  title: string
  content: any
  items?: any[]
}

interface ATSResult {
  score: number
  issues: string[]
  strengths: string[]
  missingKeywords: string[]
}

export function ResumeEditor({
  resume,
  isMobile = false,
  userId,
  creditsRemaining,
}: {
  resume: any
  isMobile?: boolean
  userId: string
  creditsRemaining: number
}) {
  const [personalInfo, setPersonalInfo] = useState(resume.personal_info || {})
  const [sections, setSections] = useState<ResumeSection[]>(resume.sections || [])
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle")
  const [exporting, setExporting] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [atsResult, setAtsResult] = useState<ATSResult | null>(resume.ai_suggestions?.ats || null)
  const [analyzingATS, setAnalyzingATS] = useState(false)
  const [generatingSummary, setGeneratingSummary] = useState(false)
  const [activeTab, setActiveTab] = useState<"editor" | "ats">("editor")
  const router = useRouter()
  const { toast } = useToast()
  const autoSaveTimer = useRef<NodeJS.Timeout | null>(null)

  // Target role from first experience or title
  const targetRole =
    sections.find((s) => s.type === "experience")?.items?.[0]?.title || resume.title?.replace(" Resume", "") || ""

  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, "")
    if (cleaned.length <= 3) return cleaned
    if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`
  }

  const triggerAutoSave = useCallback(
    (info: any, secs: ResumeSection[]) => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
      autoSaveTimer.current = setTimeout(async () => {
        setSaveStatus("saving")
        await updateResume(resume.id, { personal_info: info, sections: secs })
        setSaveStatus("saved")
        setTimeout(() => setSaveStatus("idle"), 2000)
      }, 2000)
    },
    [resume.id],
  )

  const handlePersonalInfoChange = (updates: any) => {
    const newInfo = { ...personalInfo, ...updates }
    setPersonalInfo(newInfo)
    triggerAutoSave(newInfo, sections)
  }

  const handleSave = async () => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    setSaving(true)
    setSaveStatus("saving")
    const result = await updateResume(resume.id, { personal_info: personalInfo, sections })
    setSaving(false)
    if (result.error) {
      toast({ title: "Failed to save", description: result.error, variant: "destructive" })
      setSaveStatus("idle")
      return
    }
    setSaveStatus("saved")
    toast({ title: "Saved successfully!" })
    setTimeout(() => setSaveStatus("idle"), 2000)
  }

  const handleExport = async () => {
    if (creditsRemaining !== -1 && creditsRemaining <= 0) {
      toast({
        title: "No credits remaining",
        description: "Upgrade your plan to export resumes",
        variant: "destructive",
      })
      return
    }
    setExporting(true)
    const result = await exportResume(resume.id, userId)
    setExporting(false)
    if (!result.success) {
      toast({ title: "Export failed", description: result.error, variant: "destructive" })
      return
    }
    toast({ title: "Resume exported! (1 credit used)" })
    const link = document.createElement("a")
    link.href = result.pdfUrl!
    link.download = `${resume.title}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    router.refresh()
  }

  const handleAnalyzeATS = async () => {
    setAnalyzingATS(true)
    setActiveTab("ats")
    const result = await getResumeATSScore(personalInfo, sections, targetRole)
    if (result.error) {
      toast({ title: "ATS analysis failed", description: result.error, variant: "destructive" })
    } else {
      setAtsResult(result)
      // Save ATS result
      await updateResume(resume.id, {
        personal_info: personalInfo,
        sections,
        ai_suggestions: { ats: result },
        ats_score: result.score,
      })
    }
    setAnalyzingATS(false)
  }

  const handleGenerateSummary = async () => {
    setGeneratingSummary(true)
    const result = await getAISummary(personalInfo, sections, targetRole)
    if (result.error) {
      toast({ title: "Failed to generate summary", description: result.error, variant: "destructive" })
    } else {
      // Add or update summary section
      const existingSummaryIdx = sections.findIndex((s) => s.type === "summary")
      if (existingSummaryIdx >= 0) {
        const updated = sections.map((s, i) =>
          i === existingSummaryIdx ? { ...s, content: { ...s.content, text: result.summary } } : s,
        )
        setSections(updated)
        triggerAutoSave(personalInfo, updated)
      } else {
        const newSections = [
          {
            id: Date.now().toString(),
            type: "summary" as const,
            title: "Professional Summary",
            content: { text: result.summary },
          },
          ...sections,
        ]
        setSections(newSections)
        triggerAutoSave(personalInfo, newSections)
      }
      toast({ title: "Professional summary generated!" })
    }
    setGeneratingSummary(false)
  }

  const addSection = (type: ResumeSection["type"]) => {
    const supportsItems = ["experience", "education", "projects", "volunteer", "certifications", "awards"].includes(type)
    const newSection: ResumeSection = {
      id: Date.now().toString(),
      type,
      title: getTitleForType(type),
      content: getDefaultContent(type),
      items: supportsItems ? [{ ...getDefaultContent(type), id: Date.now().toString() }] : undefined,
    }
    const updated = [...sections, newSection]
    setSections(updated)
    setEditingSection(newSection.id)
    triggerAutoSave(personalInfo, updated)
  }

  const updateSection = (id: string, updates: Partial<ResumeSection>) => {
    const updated = sections.map((s) => (s.id === id ? { ...s, ...updates } : s))
    setSections(updated)
    triggerAutoSave(personalInfo, updated)
  }

  const deleteSection = (id: string) => {
    const updated = sections.filter((s) => s.id !== id)
    setSections(updated)
    triggerAutoSave(personalInfo, updated)
  }

  const moveSection = (id: string, direction: "up" | "down") => {
    const idx = sections.findIndex((s) => s.id === id)
    if (direction === "up" && idx === 0) return
    if (direction === "down" && idx === sections.length - 1) return
    const updated = [...sections]
    const swapIdx = direction === "up" ? idx - 1 : idx + 1
    ;[updated[idx], updated[swapIdx]] = [updated[swapIdx], updated[idx]]
    setSections(updated)
    triggerAutoSave(personalInfo, updated)
  }

  const getSaveLabel = () => {
    if (saveStatus === "saving") return "Saving..."
    if (saveStatus === "saved") return "Saved!"
    return "Save"
  }

  const getATSColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-500"
  }

  const getATSBg = (score: number) => {
    if (score >= 80) return "bg-green-50 border-green-200"
    if (score >= 60) return "bg-yellow-50 border-yellow-200"
    return "bg-red-50 border-red-200"
  }

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background">
        {/* Mobile Header */}
        <div className="sticky top-0 z-50 bg-background border-b px-4 py-3 flex items-center justify-between gap-2">
          <Link href="/dashboard/creator">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowPreview(!showPreview)}>
              {showPreview ? "Edit" : "Preview"}
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={handleExport} disabled={exporting}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {showPreview ? (
          <div className="p-4 bg-muted/20">
            <ResumePDFPreview personalInfo={personalInfo} sections={sections} resumeTitle={resume.title} />
          </div>
        ) : (
          <MobileEditorBody
            personalInfo={personalInfo}
            sections={sections}
            editingSection={editingSection}
            formatPhoneNumber={formatPhoneNumber}
            handlePersonalInfoChange={handlePersonalInfoChange}
            setEditingSection={setEditingSection}
            updateSection={updateSection}
            deleteSection={deleteSection}
            addSection={addSection}
            moveSection={moveSection}
            targetRole={targetRole}
          />
        )}
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-background">
      {/* Editor Side */}
      <div className="flex-1 overflow-y-auto">
        {/* Toolbar */}
        <div className="sticky top-0 z-40 bg-background border-b px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/creator">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
            </Link>
            <div className="flex border rounded-lg overflow-hidden">
              <button
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${activeTab === "editor" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
                onClick={() => setActiveTab("editor")}
              >
                Editor
              </button>
              <button
                className={`px-3 py-1.5 text-sm font-medium transition-colors flex items-center gap-1 ${activeTab === "ats" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
                onClick={() => setActiveTab("ats")}
              >
                ATS Score
                {atsResult && (
                  <span
                    className={`ml-1 font-bold ${activeTab === "ats" ? "text-primary-foreground" : getATSColor(atsResult.score)}`}
                  >
                    {atsResult.score}
                  </span>
                )}
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleGenerateSummary}
              disabled={generatingSummary}
              className="bg-transparent gap-1.5"
            >
              {generatingSummary ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
              AI Summary
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAnalyzeATS}
              disabled={analyzingATS}
              className="bg-transparent gap-1.5"
            >
              {analyzingATS ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Analyze ATS
            </Button>
            <Button onClick={handleSave} disabled={saving} size="sm">
              {saveStatus === "saving" ? (
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
              ) : saveStatus === "saved" ? (
                <CheckCircle2 className="h-4 w-4 mr-1.5" />
              ) : (
                <Save className="h-4 w-4 mr-1.5" />
              )}
              {getSaveLabel()}
            </Button>
            <Button variant="outline" onClick={handleExport} disabled={exporting} size="sm" className="bg-transparent">
              {exporting ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Download className="h-4 w-4 mr-1.5" />}
              Export PDF
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {activeTab === "editor" ? (
            <>
              {/* Personal Info */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    1
                  </span>
                  Personal Information
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Full Name *</Label>
                    <Input
                      value={personalInfo.fullName || ""}
                      onChange={(e) => handlePersonalInfoChange({ fullName: e.target.value })}
                      placeholder="Jane Smith"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Email *</Label>
                    <Input
                      type="email"
                      value={personalInfo.email || ""}
                      onChange={(e) => handlePersonalInfoChange({ email: e.target.value })}
                      placeholder="jane@example.com"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Phone *</Label>
                    <Input
                      value={personalInfo.phone || ""}
                      onChange={(e) => handlePersonalInfoChange({ phone: formatPhoneNumber(e.target.value) })}
                      placeholder="(555) 123-4567"
                      maxLength={14}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Location</Label>
                    <Input
                      value={personalInfo.location || ""}
                      onChange={(e) => handlePersonalInfoChange({ location: e.target.value })}
                      placeholder="New York, NY"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">LinkedIn</Label>
                    <Input
                      value={personalInfo.linkedin || ""}
                      onChange={(e) => handlePersonalInfoChange({ linkedin: e.target.value })}
                      placeholder="linkedin.com/in/janesmith"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Website / Portfolio</Label>
                    <Input
                      value={personalInfo.website || ""}
                      onChange={(e) => handlePersonalInfoChange({ website: e.target.value })}
                      placeholder="janesmith.dev"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">GitHub</Label>
                    <Input
                      value={personalInfo.github || ""}
                      onChange={(e) => handlePersonalInfoChange({ github: e.target.value })}
                      placeholder="github.com/janesmith"
                      className="mt-1"
                    />
                  </div>
                </div>
              </Card>

              {/* Sections */}
              {sections.map((section, index) => (
                <SectionEditor
                  key={section.id}
                  section={section}
                  isEditing={editingSection === section.id}
                  onEdit={() => setEditingSection(section.id)}
                  onUpdate={(updates) => updateSection(section.id, updates)}
                  onDelete={() => deleteSection(section.id)}
                  onClose={() => setEditingSection(null)}
                  onMoveUp={() => moveSection(section.id, "up")}
                  onMoveDown={() => moveSection(section.id, "down")}
                  canMoveUp={index > 0}
                  canMoveDown={index < sections.length - 1}
                  targetRole={targetRole}
                />
              ))}

              {/* Add Section */}
              <Card className="p-5">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-3">
                  Add Section
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    { type: "summary" as const, label: "Summary" },
                    { type: "experience" as const, label: "Experience" },
                    { type: "education" as const, label: "Education" },
                    { type: "skills" as const, label: "Skills" },
                    { type: "projects" as const, label: "Projects" },
                    { type: "certifications" as const, label: "Certifications" },
                    { type: "languages" as const, label: "Languages" },
                    { type: "volunteer" as const, label: "Volunteer" },
                    { type: "awards" as const, label: "Awards" },
                  ].map(({ type, label }) => (
                    <Button key={type} variant="outline" size="sm" onClick={() => addSection(type)} className="bg-transparent gap-1.5">
                      <Plus className="h-3.5 w-3.5" />
                      {label}
                    </Button>
                  ))}
                </div>
              </Card>
            </>
          ) : (
            <ATSPanel atsResult={atsResult} analyzingATS={analyzingATS} onReanalyze={handleAnalyzeATS} />
          )}
        </div>
      </div>

      {/* PDF Preview Side */}
      <div className="w-[45%] border-l border-border bg-muted/10 overflow-y-auto">
        <ResumePDFPreview personalInfo={personalInfo} sections={sections} resumeTitle={resume.title} />
      </div>
    </div>
  )
}

function ATSPanel({
  atsResult,
  analyzingATS,
  onReanalyze,
}: {
  atsResult: ATSResult | null
  analyzingATS: boolean
  onReanalyze: () => void
}) {
  if (analyzingATS) {
    return (
      <Card className="p-8 flex flex-col items-center justify-center gap-4 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="font-medium">Analyzing your resume for ATS compatibility...</p>
        <p className="text-sm text-muted-foreground">This takes a few seconds</p>
      </Card>
    )
  }

  if (!atsResult) {
    return (
      <Card className="p-8 flex flex-col items-center justify-center gap-4 text-center">
        <Sparkles className="h-12 w-12 text-primary/30" />
        <h3 className="text-xl font-semibold">ATS Analysis</h3>
        <p className="text-muted-foreground max-w-sm">
          Run an ATS analysis to see how well your resume will perform with Applicant Tracking Systems used by top
          companies.
        </p>
        <Button onClick={onReanalyze} className="gap-2">
          <Sparkles className="h-4 w-4" />
          Analyze Now
        </Button>
      </Card>
    )
  }

  const scoreColor =
    atsResult.score >= 80 ? "text-green-600" : atsResult.score >= 60 ? "text-yellow-600" : "text-red-500"
  const scoreBg =
    atsResult.score >= 80 ? "bg-green-50 border-green-200" : atsResult.score >= 60 ? "bg-yellow-50 border-yellow-200" : "bg-red-50 border-red-200"
  const scoreLabel = atsResult.score >= 80 ? "Excellent" : atsResult.score >= 60 ? "Good" : "Needs Work"

  return (
    <div className="space-y-5">
      <Card className={`p-6 border-2 ${scoreBg}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">ATS Compatibility Score</p>
            <div className="flex items-end gap-2 mt-1">
              <span className={`text-5xl font-bold ${scoreColor}`}>{atsResult.score}</span>
              <span className="text-muted-foreground text-lg mb-1">/100</span>
            </div>
            <Badge
              className={`mt-2 ${atsResult.score >= 80 ? "bg-green-100 text-green-700" : atsResult.score >= 60 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"} border-0`}
            >
              {scoreLabel}
            </Badge>
          </div>
          <div className="relative h-24 w-24">
            <svg viewBox="0 0 100 100" className="transform -rotate-90 h-24 w-24">
              <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="10" className="text-muted/30" />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                strokeDasharray={`${atsResult.score * 2.51} 251`}
                className={scoreColor}
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </Card>

      {atsResult.issues.length > 0 && (
        <Card className="p-5">
          <h4 className="font-semibold text-sm flex items-center gap-2 mb-3 text-destructive">
            <AlertCircle className="h-4 w-4" />
            Issues to Fix ({atsResult.issues.length})
          </h4>
          <ul className="space-y-2">
            {atsResult.issues.map((issue, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-destructive mt-2 shrink-0" />
                {issue}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {atsResult.strengths.length > 0 && (
        <Card className="p-5">
          <h4 className="font-semibold text-sm flex items-center gap-2 mb-3 text-green-600">
            <CheckCircle2 className="h-4 w-4" />
            Strengths ({atsResult.strengths.length})
          </h4>
          <ul className="space-y-2">
            {atsResult.strengths.map((strength, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
                {strength}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {atsResult.missingKeywords.length > 0 && (
        <Card className="p-5">
          <h4 className="font-semibold text-sm mb-3 text-muted-foreground">Missing Keywords</h4>
          <div className="flex flex-wrap gap-1.5">
            {atsResult.missingKeywords.map((kw, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                + {kw}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      <Button variant="outline" className="w-full bg-transparent gap-2" onClick={onReanalyze} disabled={analyzingATS}>
        <RefreshCw className="h-4 w-4" />
        Re-analyze
      </Button>
    </div>
  )
}

function MobileEditorBody({
  personalInfo,
  sections,
  editingSection,
  formatPhoneNumber,
  handlePersonalInfoChange,
  setEditingSection,
  updateSection,
  deleteSection,
  addSection,
  moveSection,
  targetRole,
}: any) {
  return (
    <div className="p-4 space-y-4">
      <Card className="p-4">
        <h2 className="text-base font-semibold mb-3">Personal Information</h2>
        <div className="space-y-2">
          {[
            { key: "fullName", label: "Full Name", placeholder: "Jane Smith" },
            { key: "email", label: "Email", placeholder: "jane@example.com", type: "email" },
            { key: "phone", label: "Phone", placeholder: "(555) 123-4567" },
            { key: "location", label: "Location", placeholder: "New York, NY" },
            { key: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/in/janesmith" },
            { key: "website", label: "Website", placeholder: "janesmith.dev" },
          ].map(({ key, label, placeholder, type }) => (
            <div key={key}>
              <Label className="text-xs">{label}</Label>
              <Input
                type={type || "text"}
                value={personalInfo[key] || ""}
                onChange={(e) =>
                  handlePersonalInfoChange({ [key]: key === "phone" ? formatPhoneNumber(e.target.value) : e.target.value })
                }
                placeholder={placeholder}
                className="mt-1 h-8 text-sm"
                maxLength={key === "phone" ? 14 : undefined}
              />
            </div>
          ))}
        </div>
      </Card>

      {sections.map((section: ResumeSection, index: number) => (
        <SectionEditor
          key={section.id}
          section={section}
          isEditing={editingSection === section.id}
          onEdit={() => setEditingSection(section.id)}
          onUpdate={(updates: any) => updateSection(section.id, updates)}
          onDelete={() => deleteSection(section.id)}
          onClose={() => setEditingSection(null)}
          onMoveUp={() => moveSection(section.id, "up")}
          onMoveDown={() => moveSection(section.id, "down")}
          canMoveUp={index > 0}
          canMoveDown={index < sections.length - 1}
          isMobile={true}
          targetRole={targetRole}
        />
      ))}

      <Card className="p-4">
        <h3 className="font-semibold mb-2 text-sm">Add Section</h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            { type: "summary" as const, label: "Summary" },
            { type: "experience" as const, label: "Experience" },
            { type: "education" as const, label: "Education" },
            { type: "skills" as const, label: "Skills" },
            { type: "projects" as const, label: "Projects" },
            { type: "certifications" as const, label: "Certifications" },
            { type: "languages" as const, label: "Languages" },
            { type: "volunteer" as const, label: "Volunteer" },
          ].map(({ type, label }) => (
            <Button key={type} variant="outline" size="sm" onClick={() => addSection(type)} className="text-xs h-8 bg-transparent">
              <Plus className="h-3 w-3 mr-1" />
              {label}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  )
}

function SectionEditor({
  section,
  isEditing,
  onEdit,
  onUpdate,
  onDelete,
  onClose,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  isMobile = false,
  targetRole = "",
}: {
  section: ResumeSection
  isEditing: boolean
  onEdit: () => void
  onUpdate: (updates: Partial<ResumeSection>) => void
  onDelete: () => void
  onClose: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  canMoveUp: boolean
  canMoveDown: boolean
  isMobile?: boolean
  targetRole?: string
}) {
  const [localContent, setLocalContent] = useState(section.content)
  const [localItems, setLocalItems] = useState(section.items || [])

  useEffect(() => {
    setLocalContent(section.content)
    setLocalItems(section.items || [])
  }, [section.content, section.items, isEditing])

  const handleContentChange = (newContent: any) => {
    setLocalContent(newContent)
    onUpdate({ content: newContent })
  }

  const handleAddItem = () => {
    const newItem = { ...getDefaultContent(section.type), id: Date.now().toString() }
    const updated = [...localItems, newItem]
    setLocalItems(updated)
    onUpdate({ items: updated })
  }

  const handleUpdateItem = (index: number, updates: any) => {
    const updated = localItems.map((item: any, i: number) => (i === index ? { ...item, ...updates } : item))
    setLocalItems(updated)
    onUpdate({ items: updated })
  }

  const handleDeleteItem = (index: number) => {
    const updated = localItems.filter((_: any, i: number) => i !== index)
    setLocalItems(updated)
    onUpdate({ items: updated })
  }

  const supportsItems = ["experience", "education", "projects", "volunteer", "certifications", "awards"].includes(
    section.type,
  )

  if (!isEditing) {
    return (
      <Card className={`${isMobile ? "p-3" : "p-5"} group`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-muted-foreground/40" />
            <h3 className={`font-semibold ${isMobile ? "text-sm" : ""}`}>{section.title}</h3>
            {supportsItems && localItems.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {localItems.length} {localItems.length === 1 ? "entry" : "entries"}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={onMoveUp} disabled={!canMoveUp} className="h-7 w-7 p-0">
              <ChevronUp className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onMoveDown} disabled={!canMoveDown} className="h-7 w-7 p-0">
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onEdit} className="h-7 w-7 p-0">
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
        {section.type === "skills" && localContent?.skills && (
          <p className="mt-1.5 text-xs text-muted-foreground truncate">{localContent.skills.slice(0, 80)}...</p>
        )}
        {section.type === "summary" && localContent?.text && (
          <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2">{localContent.text}</p>
        )}
      </Card>
    )
  }

  return (
    <Card className={`${isMobile ? "p-4" : "p-6"} border-primary/40 shadow-sm`}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Input
            value={section.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            className="font-semibold text-base max-w-xs"
          />
          <Button variant="outline" size="sm" onClick={onClose} className="bg-transparent">
            Done
          </Button>
        </div>

        {section.type === "summary" && (
          <SummaryEditor content={localContent} onChange={handleContentChange} targetRole={targetRole} />
        )}

        {supportsItems ? (
          <div className="space-y-4">
            {localItems.map((item: any, index: number) => (
              <Card key={item.id || index} className="p-4 bg-muted/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">Entry {index + 1}</span>
                  {localItems.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteItem(index)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
                {section.type === "experience" && (
                  <ExperienceEditor
                    content={item}
                    onChange={(updates) => handleUpdateItem(index, updates)}
                    targetRole={targetRole}
                  />
                )}
                {section.type === "education" && (
                  <EducationEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />
                )}
                {section.type === "projects" && (
                  <ProjectsEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />
                )}
                {section.type === "volunteer" && (
                  <VolunteerEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />
                )}
                {section.type === "certifications" && (
                  <CertificationsEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />
                )}
                {section.type === "awards" && (
                  <AwardsEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />
                )}
              </Card>
            ))}
            <Button variant="outline" size="sm" onClick={handleAddItem} className="w-full bg-transparent gap-2">
              <Plus className="h-3.5 w-3.5" />
              Add Another Entry
            </Button>
          </div>
        ) : (
          <>
            {section.type === "skills" && (
              <SkillsEditor content={localContent} onChange={handleContentChange} targetRole={targetRole} />
            )}
            {section.type === "languages" && (
              <LanguagesEditor content={localContent} onChange={handleContentChange} />
            )}
          </>
        )}
      </div>
    </Card>
  )
}

function SummaryEditor({
  content,
  onChange,
  targetRole,
}: {
  content: any
  onChange: (c: any) => void
  targetRole: string
}) {
  const [generating, setGenerating] = useState(false)
  const { toast } = useToast()

  const handleGenerate = async () => {
    setGenerating(true)
    const result = await getAISummary({}, [], targetRole)
    if (result.summary) {
      onChange({ ...content, text: result.summary })
    } else {
      toast({ title: "Failed to generate", description: result.error, variant: "destructive" })
    }
    setGenerating(false)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground uppercase tracking-wide">Summary</Label>
        <Button
          variant="outline"
          size="sm"
          onClick={handleGenerate}
          disabled={generating}
          className="bg-transparent gap-1.5 h-7 text-xs"
        >
          {generating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3" />}
          AI Generate
        </Button>
      </div>
      <Textarea
        value={content?.text || ""}
        onChange={(e) => onChange({ ...content, text: e.target.value })}
        placeholder="Results-driven Software Engineer with 5+ years of experience building scalable web applications..."
        rows={4}
      />
      <p className="text-xs text-muted-foreground">Aim for 3-4 sentences, ~60-80 words. Avoid first person (I, me, my).</p>
    </div>
  )
}

function ExperienceEditor({
  content,
  onChange,
  targetRole,
}: {
  content: any
  onChange: (c: any) => void
  targetRole: string
}) {
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [rewritingBullet, setRewritingBullet] = useState<number | null>(null)
  const { toast } = useToast()

  const fetchSuggestions = async () => {
    if (!content.title) {
      toast({ title: "Enter a job title first", variant: "destructive" })
      return
    }
    setLoadingSuggestions(true)
    const result = await getAIBulletSuggestions(content.title, content.company || "", content.description || "")
    if (result.error) {
      toast({ title: "Failed to get suggestions", description: result.error, variant: "destructive" })
    } else {
      setAiSuggestions(result.suggestions)
    }
    setLoadingSuggestions(false)
  }

  const handleRewriteBullet = async (bulletIndex: number) => {
    const bullets = (content.description || "").split("\n").filter((l: string) => l.trim())
    const bullet = bullets[bulletIndex]
    if (!bullet) return
    setRewritingBullet(bulletIndex)
    const result = await rewriteBulletPoint(bullet, content.title || targetRole)
    if (result.rewritten) {
      bullets[bulletIndex] = "• " + result.rewritten.replace(/^[•\-]\s*/, "")
      onChange({ ...content, description: bullets.join("\n") })
    }
    setRewritingBullet(null)
  }

  const appendSuggestion = (bullet: string) => {
    const current = content.description || ""
    const newLine = "• " + bullet.replace(/^[•\-]\s*/, "")
    onChange({ ...content, description: current ? current + "\n" + newLine : newLine })
    setAiSuggestions((prev) => prev.filter((s) => s !== bullet))
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Job Title *</Label>
          <Input
            value={content.title || ""}
            onChange={(e) => onChange({ ...content, title: e.target.value })}
            placeholder="Software Engineer"
            className="mt-1 h-8"
          />
        </div>
        <div>
          <Label className="text-xs">Company *</Label>
          <Input
            value={content.company || ""}
            onChange={(e) => onChange({ ...content, company: e.target.value })}
            placeholder="Google"
            className="mt-1 h-8"
          />
        </div>
        <div>
          <Label className="text-xs">Start Date</Label>
          <Input
            value={content.startDate || ""}
            onChange={(e) => onChange({ ...content, startDate: e.target.value })}
            placeholder="Jan 2022"
            className="mt-1 h-8"
          />
        </div>
        <div>
          <Label className="text-xs">End Date</Label>
          <Input
            value={content.endDate || ""}
            onChange={(e) => onChange({ ...content, endDate: e.target.value })}
            placeholder="Present"
            className="mt-1 h-8"
          />
        </div>
        <div className="col-span-2">
          <Label className="text-xs">Location (optional)</Label>
          <Input
            value={content.location || ""}
            onChange={(e) => onChange({ ...content, location: e.target.value })}
            placeholder="San Francisco, CA (Remote)"
            className="mt-1 h-8"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <Label className="text-xs">Bullet Points (one per line)</Label>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchSuggestions}
            disabled={loadingSuggestions}
            className="h-6 text-xs bg-transparent gap-1"
          >
            {loadingSuggestions ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            AI Suggestions
          </Button>
        </div>
        <Textarea
          value={content.description || ""}
          onChange={(e) => onChange({ ...content, description: e.target.value })}
          placeholder={`• Built scalable APIs serving 1M+ users\n• Led team of 6 engineers to ship product on time\n• Reduced load time by 45% via caching`}
          rows={5}
          className="text-sm font-mono"
        />
        <p className="text-xs text-muted-foreground mt-1">Start each line with "•" or "-". Use strong action verbs and metrics.</p>
      </div>

      {aiSuggestions.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-primary flex items-center gap-1.5">
            <Sparkles className="h-3 w-3" />
            AI-Generated Bullet Points — click to add:
          </p>
          {aiSuggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => appendSuggestion(s)}
              className="w-full text-left text-xs p-2.5 rounded-md border border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 hover:border-primary transition-colors"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function EducationEditor({ content, onChange }: { content: any; onChange: (c: any) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        { key: "degree", label: "Degree", placeholder: "Bachelor of Science" },
        { key: "major", label: "Major / Field of Study", placeholder: "Computer Science" },
        { key: "school", label: "School / University", placeholder: "MIT" },
        { key: "year", label: "Graduation Year", placeholder: "2022" },
        { key: "gpa", label: "GPA (optional)", placeholder: "3.8" },
        { key: "honors", label: "Honors (optional)", placeholder: "Cum Laude" },
      ].map(({ key, label, placeholder }) => (
        <div key={key} className={key === "school" ? "col-span-2" : ""}>
          <Label className="text-xs">{label}</Label>
          <Input
            value={content[key] || ""}
            onChange={(e) => onChange({ ...content, [key]: e.target.value })}
            placeholder={placeholder}
            className="mt-1 h-8"
          />
        </div>
      ))}
    </div>
  )
}

function SkillsEditor({
  content,
  onChange,
  targetRole,
}: {
  content: any
  onChange: (c: any) => void
  targetRole: string
}) {
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([])
  const [categories, setCategories] = useState<Record<string, string[]>>({})
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const { toast } = useToast()

  const fetchSkillSuggestions = async () => {
    setLoadingSuggestions(true)
    const result = await getAISkillsSuggestions(targetRole, content.skills || "")
    if (result.error) {
      toast({ title: "Failed to get suggestions", description: result.error, variant: "destructive" })
    } else {
      setAiSuggestions(result.suggestions)
      setCategories(result.categories)
    }
    setLoadingSuggestions(false)
  }

  const addSkill = (skill: string) => {
    const current = content.skills || ""
    const skills = current
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean)
    if (!skills.includes(skill)) {
      const updated = [...skills, skill].join(", ")
      onChange({ ...content, skills: updated })
    }
    setAiSuggestions((prev) => prev.filter((s) => s !== skill))
  }

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1">
          <Label className="text-xs">Skills (comma separated)</Label>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchSkillSuggestions}
            disabled={loadingSuggestions}
            className="h-6 text-xs bg-transparent gap-1"
          >
            {loadingSuggestions ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            AI Suggestions
          </Button>
        </div>
        <Textarea
          value={content.skills || ""}
          onChange={(e) => onChange({ ...content, skills: e.target.value })}
          placeholder="JavaScript, React, Node.js, Python, AWS, PostgreSQL, Git"
          rows={3}
          className="text-sm"
        />
      </div>

      {Object.entries(categories).length > 0 && (
        <div className="space-y-2">
          {Object.entries(categories).map(([cat, skills]) => (
            <div key={cat}>
              <p className="text-xs font-medium text-muted-foreground mb-1.5">{cat}</p>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <button
                    key={skill}
                    onClick={() => addSkill(skill)}
                    className="text-xs px-2 py-0.5 rounded-full border border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 hover:border-primary transition-colors"
                  >
                    + {skill}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProjectsEditor({ content, onChange }: { content: any; onChange: (c: any) => void }) {
  return (
    <div className="space-y-3">
      {[
        { key: "name", label: "Project Name", placeholder: "E-commerce Platform", full: false },
        { key: "url", label: "Project URL (optional)", placeholder: "github.com/user/project", full: false },
        { key: "technologies", label: "Technologies Used", placeholder: "React, Node.js, PostgreSQL", full: true },
        { key: "description", label: "Description", placeholder: "Built a full-stack e-commerce platform...", full: true, rows: 3 },
      ].map(({ key, label, placeholder, full, rows }) => (
        <div key={key} className={full ? "" : "grid grid-cols-1"}>
          <Label className="text-xs">{label}</Label>
          {rows ? (
            <Textarea
              value={content[key] || ""}
              onChange={(e) => onChange({ ...content, [key]: e.target.value })}
              placeholder={placeholder}
              rows={rows}
              className="mt-1 text-sm"
            />
          ) : (
            <Input
              value={content[key] || ""}
              onChange={(e) => onChange({ ...content, [key]: e.target.value })}
              placeholder={placeholder}
              className="mt-1 h-8"
            />
          )}
        </div>
      ))}
    </div>
  )
}

function VolunteerEditor({ content, onChange }: { content: any; onChange: (c: any) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {[
          { key: "role", label: "Role", placeholder: "Volunteer Coordinator" },
          { key: "organization", label: "Organization", placeholder: "Local Food Bank" },
          { key: "startDate", label: "Start Date", placeholder: "Jan 2022" },
          { key: "endDate", label: "End Date", placeholder: "Present" },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <Label className="text-xs">{label}</Label>
            <Input
              value={content[key] || ""}
              onChange={(e) => onChange({ ...content, [key]: e.target.value })}
              placeholder={placeholder}
              className="mt-1 h-8"
            />
          </div>
        ))}
      </div>
      <div>
        <Label className="text-xs">Description (one bullet per line)</Label>
        <Textarea
          value={content.description || ""}
          onChange={(e) => onChange({ ...content, description: e.target.value })}
          placeholder={`• Organized community food drives serving 500+ families\n• Coordinated 50+ volunteers for annual events`}
          rows={3}
          className="mt-1 text-sm font-mono"
        />
      </div>
    </div>
  )
}

function CertificationsEditor({ content, onChange }: { content: any; onChange: (c: any) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        { key: "name", label: "Certification Name", placeholder: "AWS Certified Solutions Architect", full: true },
        { key: "issuer", label: "Issuing Organization", placeholder: "Amazon Web Services", full: false },
        { key: "date", label: "Date Obtained", placeholder: "May 2023", full: false },
        { key: "expiration", label: "Expiration (optional)", placeholder: "May 2026", full: false },
        { key: "credentialId", label: "Credential ID (optional)", placeholder: "ABC-123456", full: false },
      ].map(({ key, label, placeholder, full }) => (
        <div key={key} className={full ? "col-span-2" : ""}>
          <Label className="text-xs">{label}</Label>
          <Input
            value={content[key] || ""}
            onChange={(e) => onChange({ ...content, [key]: e.target.value })}
            placeholder={placeholder}
            className="mt-1 h-8"
          />
        </div>
      ))}
    </div>
  )
}

function LanguagesEditor({ content, onChange }: { content: any; onChange: (c: any) => void }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs">Languages (format: Language - Proficiency, one per line)</Label>
      <Textarea
        value={content.languages || ""}
        onChange={(e) => onChange({ ...content, languages: e.target.value })}
        placeholder={`English - Native\nSpanish - Professional Working Proficiency\nFrench - Conversational`}
        rows={5}
        className="text-sm font-mono"
      />
      <p className="text-xs text-muted-foreground">
        Proficiency levels: Native, Fluent, Professional, Conversational, Basic
      </p>
    </div>
  )
}

function AwardsEditor({ content, onChange }: { content: any; onChange: (c: any) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {[
          { key: "name", label: "Award Name", placeholder: "Employee of the Year", full: false },
          { key: "issuer", label: "Issuing Organization", placeholder: "Tech Corp", full: false },
          { key: "date", label: "Date Received", placeholder: "December 2023", full: false },
        ].map(({ key, label, placeholder, full }) => (
          <div key={key} className={full ? "col-span-2" : ""}>
            <Label className="text-xs">{label}</Label>
            <Input
              value={content[key] || ""}
              onChange={(e) => onChange({ ...content, [key]: e.target.value })}
              placeholder={placeholder}
              className="mt-1 h-8"
            />
          </div>
        ))}
      </div>
      <div>
        <Label className="text-xs">Description</Label>
        <Textarea
          value={content.description || ""}
          onChange={(e) => onChange({ ...content, description: e.target.value })}
          placeholder="Recognized for exceptional performance and leadership in Q4 2023..."
          rows={2}
          className="mt-1 text-sm"
        />
      </div>
    </div>
  )
}

function getTitleForType(type: ResumeSection["type"]): string {
  const titles: Record<string, string> = {
    summary: "Professional Summary",
    experience: "Work Experience",
    education: "Education",
    skills: "Skills",
    projects: "Projects",
    certifications: "Certifications",
    languages: "Languages",
    volunteer: "Volunteer Experience",
    awards: "Awards & Achievements",
    custom: "Custom Section",
  }
  return titles[type] || "Custom Section"
}

function getDefaultContent(type: ResumeSection["type"]) {
  switch (type) {
    case "summary":
      return { text: "" }
    case "experience":
      return { title: "", company: "", location: "", startDate: "", endDate: "", description: "" }
    case "education":
      return { degree: "", major: "", school: "", year: "", gpa: "", honors: "" }
    case "skills":
      return { skills: "" }
    case "projects":
      return { name: "", url: "", description: "", technologies: "" }
    case "volunteer":
      return { role: "", organization: "", startDate: "", endDate: "", description: "" }
    case "certifications":
      return { name: "", issuer: "", date: "", expiration: "", credentialId: "" }
    case "languages":
      return { languages: "" }
    case "awards":
      return { name: "", issuer: "", date: "", description: "" }
    default:
      return {}
  }
}
