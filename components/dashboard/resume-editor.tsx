"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Save, ArrowLeft, Download } from 'lucide-react'
import { updateResume, exportResume } from "@/app/actions/created-resume"
import { useRouter } from 'next/navigation'
import { useToast } from "@/hooks/use-toast"
import { ResumePDFPreview } from "./resume-pdf-preview"
import Link from "next/link"

interface ResumeSection {
  id: string
  type: "experience" | "education" | "skills" | "projects" | "certifications" | "languages" | "volunteer" | "awards" | "custom"
  title: string
  content: any
  items?: any[] // Added items array for multiple entries
}

export function ResumeEditor({ resume, isMobile = false, userId, creditsRemaining }: { resume: any; isMobile?: boolean; userId: string; creditsRemaining: number }) {
  const [personalInfo, setPersonalInfo] = useState(resume.personal_info || {})
  const [sections, setSections] = useState<ResumeSection[]>(resume.sections || [])
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle") // Added save status tracking
  const [exporting, setExporting] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, "")
    if (cleaned.length <= 3) return cleaned
    if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`
  }

  const handleSave = async () => {
    setSaving(true)
    setSaveStatus("saving") // Update status to saving
    const result = await updateResume(resume.id, { personal_info: personalInfo, sections })
    setSaving(false)

    if (result.error) {
      toast({ title: "Failed to save", description: result.error, variant: "destructive" })
      setSaveStatus("idle")
      return
    }

    setSaveStatus("saved")
    toast({ title: "✓ Saved successfully!" })
    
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

    toast({ title: "✓ Resume exported! (1 credit used)" })
    
    // Trigger download
    const link = document.createElement("a")
    link.href = result.pdfUrl
    link.download = `${resume.title}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    // Refresh to update credits
    router.refresh()
  }

  const addSection = (type: ResumeSection["type"]) => {
    const supportsMultipleItems = ["experience", "education", "projects", "volunteer", "certifications", "awards"].includes(type)
    
    const newSection: ResumeSection = {
      id: Date.now().toString(),
      type,
      title: getTitleForType(type),
      content: getDefaultContent(type),
      items: supportsMultipleItems ? [{ ...getDefaultContent(type), id: Date.now().toString() }] : undefined,
    }
    setSections([...sections, newSection])
    setEditingSection(newSection.id)
  }

  const updateSection = (id: string, updates: Partial<ResumeSection>) => {
    setSections(sections.map((s) => (s.id === id ? { ...s, ...updates } : s)))
  }

  const deleteSection = (id: string) => {
    setSections(sections.filter((s) => s.id !== id))
  }

  if (isMobile) {
    return (
      <div className="min-h-screen">
        {/* Mobile Header */}
        <div className="sticky top-0 z-50 bg-background border-b p-4 flex items-center justify-between">
          <Link href="/dashboard/creator">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowPreview(!showPreview)}>
              {showPreview ? "Edit" : "Preview"}
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saveStatus === "saving" ? "Saving..." : saveStatus === "saved" ? "Saved!" : "Save"}
            </Button>
            <Button size="sm" variant="outline" onClick={handleExport} disabled={exporting}>
              <Download className="h-4 w-4 mr-2" />
              {exporting ? "Exporting..." : "Export"}
            </Button>
          </div>
        </div>

        {showPreview ? (
          <div className="p-4 bg-muted/20">
            <ResumePDFPreview personalInfo={personalInfo} sections={sections} resumeTitle={resume.title} />
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {/* Personal Info */}
            <Card className="p-4">
              <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm">Full Name *</Label>
                  <Input
                    value={personalInfo.fullName || ""}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                    placeholder="John Doe"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm">Email *</Label>
                  <Input
                    type="email"
                    value={personalInfo.email || ""}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                    placeholder="john@example.com"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm">Phone *</Label>
                  <Input
                    value={personalInfo.phone || ""}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, phone: formatPhoneNumber(e.target.value) })}
                    placeholder="(555) 123-4567"
                    className="mt-1"
                    maxLength={14}
                  />
                </div>
                <div>
                  <Label className="text-sm">Location</Label>
                  <Input
                    value={personalInfo.location || ""}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, location: e.target.value })}
                    placeholder="New York, NY"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm">LinkedIn</Label>
                  <Input
                    value={personalInfo.linkedin || ""}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, linkedin: e.target.value })}
                    placeholder="linkedin.com/in/johndoe"
                    className="mt-1"
                  />
                </div>
              </div>
            </Card>

            {/* Sections */}
            {sections.map((section) => (
              <SectionEditor
                key={section.id}
                section={section}
                isEditing={editingSection === section.id}
                onEdit={() => setEditingSection(section.id)}
                onUpdate={(updates) => updateSection(section.id, updates)}
                onDelete={() => deleteSection(section.id)}
                onClose={() => setEditingSection(null)}
                isMobile={true}
              />
            ))}

            {/* Add Section */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3 text-sm">Add Section</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={() => addSection("experience")} className="text-xs h-9">
                  <Plus className="h-3 w-3 mr-1" />
                  Experience
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection("education")} className="text-xs h-9">
                  <Plus className="h-3 w-3 mr-1" />
                  Education
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection("skills")} className="text-xs h-9">
                  <Plus className="h-3 w-3 mr-1" />
                  Skills
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection("projects")} className="text-xs h-9">
                  <Plus className="h-3 w-3 mr-1" />
                  Projects
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection("certifications")} className="text-xs h-9">
                  <Plus className="h-3 w-3 mr-1" />
                  Certifications
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection("languages")} className="text-xs h-9">
                  <Plus className="h-3 w-3 mr-1" />
                  Languages
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection("volunteer")} className="text-xs h-9">
                  <Plus className="h-3 w-3 mr-1" />
                  Volunteer
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection("awards")} className="text-xs h-9">
                  <Plus className="h-3 w-3 mr-1" />
                  Awards
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Editor Side */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard/creator">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Resumes
            </Button>
          </Link>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saveStatus === "saving" ? "Saving..." : saveStatus === "saved" ? "Saved!" : "Save"}
            </Button>
            <Button variant="outline" onClick={handleExport} disabled={exporting}>
              <Download className="h-4 w-4 mr-2" />
              {exporting ? "Exporting..." : "Export PDF (1 credit)"}
            </Button>
          </div>
        </div>

        {/* Personal Info - Fixed at top */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Personal Information</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Full Name *</Label>
              <Input
                value={personalInfo.fullName || ""}
                onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                placeholder="John Doe"
              />
            </div>
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                value={personalInfo.email || ""}
                onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                placeholder="john@example.com"
              />
            </div>
            <div>
              <Label>Phone *</Label>
              <Input
                value={personalInfo.phone || ""}
                onChange={(e) => setPersonalInfo({ ...personalInfo, phone: formatPhoneNumber(e.target.value) })}
                placeholder="(555) 123-4567"
                maxLength={14}
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                value={personalInfo.location || ""}
                onChange={(e) => setPersonalInfo({ ...personalInfo, location: e.target.value })}
                placeholder="New York, NY"
              />
            </div>
            <div>
              <Label>LinkedIn</Label>
              <Input
                value={personalInfo.linkedin || ""}
                onChange={(e) => setPersonalInfo({ ...personalInfo, linkedin: e.target.value })}
                placeholder="linkedin.com/in/johndoe"
              />
            </div>
          </div>
        </Card>

        {/* Sections */}
        {sections.map((section) => (
          <SectionEditor
            key={section.id}
            section={section}
            isEditing={editingSection === section.id}
            onEdit={() => setEditingSection(section.id)}
            onUpdate={(updates) => updateSection(section.id, updates)}
            onDelete={() => deleteSection(section.id)}
            onClose={() => setEditingSection(null)}
          />
        ))}

        {/* Add Section Button */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Add Section</h3>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => addSection("experience")}>
              <Plus className="h-4 w-4 mr-2" />
              Experience
            </Button>
            <Button variant="outline" size="sm" onClick={() => addSection("education")}>
              <Plus className="h-4 w-4 mr-2" />
              Education
            </Button>
            <Button variant="outline" size="sm" onClick={() => addSection("skills")}>
              <Plus className="h-4 w-4 mr-2" />
              Skills
            </Button>
            <Button variant="outline" size="sm" onClick={() => addSection("projects")}>
              <Plus className="h-4 w-4 mr-2" />
              Projects
            </Button>
            <Button variant="outline" size="sm" onClick={() => addSection("certifications")}>
              <Plus className="h-4 w-4 mr-2" />
              Certifications
            </Button>
            <Button variant="outline" size="sm" onClick={() => addSection("languages")}>
              <Plus className="h-4 w-4 mr-2" />
              Languages
            </Button>
            <Button variant="outline" size="sm" onClick={() => addSection("volunteer")}>
              <Plus className="h-4 w-4 mr-2" />
              Volunteer
            </Button>
            <Button variant="outline" size="sm" onClick={() => addSection("awards")}>
              <Plus className="h-4 w-4 mr-2" />
              Awards
            </Button>
          </div>
        </Card>
      </div>

      {/* PDF Preview Side */}
      <div className="w-1/2 border-l border-border bg-muted/20 overflow-y-auto">
        <ResumePDFPreview personalInfo={personalInfo} sections={sections} resumeTitle={resume.title} />
      </div>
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
  isMobile = false,
}: {
  section: ResumeSection
  isEditing: boolean
  onEdit: () => void
  onUpdate: (updates: Partial<ResumeSection>) => void
  onDelete: () => void
  onClose: () => void
  isMobile?: boolean
}) {
  const [localContent, setLocalContent] = useState(section.content)
  const [localItems, setLocalItems] = useState(section.items || []) // Added state for items

  useEffect(() => {
    setLocalContent(section.content)
    setLocalItems(section.items || [])
  }, [section.content, section.items, isEditing])

  const handleContentChange = (newContent: any) => {
    setLocalContent(newContent)
    onUpdate({ content: newContent })
  }

  const handleAddItem = () => {
    const newItem = getDefaultContent(section.type)
    const updatedItems = [...localItems, { ...newItem, id: Date.now().toString() }]
    setLocalItems(updatedItems)
    onUpdate({ items: updatedItems })
  }

  const handleUpdateItem = (index: number, updates: any) => {
    const updatedItems = localItems.map((item, i) => (i === index ? { ...item, ...updates } : item))
    setLocalItems(updatedItems)
    onUpdate({ items: updatedItems })
  }

  const handleDeleteItem = (index: number) => {
    const updatedItems = localItems.filter((_, i) => i !== index)
    setLocalItems(updatedItems)
    onUpdate({ items: updatedItems })
  }

  const supportsMultipleItems = ["experience", "education", "projects", "volunteer", "certifications", "awards"].includes(section.type)

  if (!isEditing) {
    return (
      <Card className={isMobile ? "p-4" : "p-6"}>
        <div className="flex items-center justify-between">
          <h3 className={`font-semibold ${isMobile ? "text-base" : "text-lg"}`}>{section.title}</h3>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onEdit}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">
          {supportsMultipleItems && localItems.length > 0 && (
            <p>{localItems.length} {localItems.length === 1 ? 'entry' : 'entries'}</p>
          )}
          {section.type === "skills" && localContent.skills && <p>{localContent.skills.slice(0, 50)}...</p>}
          {section.type === "languages" && localContent.languages && <p>{localContent.languages.slice(0, 50)}...</p>}
        </div>
      </Card>
    )
  }

  return (
    <Card className={isMobile ? "p-4" : "p-6"}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Input
            value={section.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            className="text-lg font-semibold"
          />
          <Button variant="ghost" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>

        {supportsMultipleItems ? (
          <div className="space-y-4">
            {localItems.map((item, index) => (
              <Card key={item.id || index} className="p-4 bg-secondary/30">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-medium">Entry #{index + 1}</h4>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteItem(index)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {section.type === "experience" && <ExperienceEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />}
                {section.type === "education" && <EducationEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />}
                {section.type === "projects" && <ProjectsEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />}
                {section.type === "volunteer" && <VolunteerEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />}
                {section.type === "certifications" && <CertificationsEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />}
                {section.type === "awards" && <AwardsEditor content={item} onChange={(updates) => handleUpdateItem(index, updates)} />}
              </Card>
            ))}
            <Button variant="outline" size="sm" onClick={handleAddItem} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Another {section.title.slice(0, -1)}
            </Button>
          </div>
        ) : (
          <>
            {section.type === "skills" && <SkillsEditor content={localContent} onChange={handleContentChange} />}
            {section.type === "languages" && <LanguagesEditor content={localContent} onChange={handleContentChange} />}
          </>
        )}
      </div>
    </Card>
  )
}

function ExperienceEditor({ content, onChange }: { content: any; onChange: (content: any) => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Job Title</Label>
          <Input
            value={content.title || ""}
            onChange={(e) => onChange({ ...content, title: e.target.value })}
            placeholder="Software Engineer"
          />
        </div>
        <div>
          <Label>Company</Label>
          <Input
            value={content.company || ""}
            onChange={(e) => onChange({ ...content, company: e.target.value })}
            placeholder="Google"
          />
        </div>
        <div>
          <Label>Start Date</Label>
          <Input
            value={content.startDate || ""}
            onChange={(e) => onChange({ ...content, startDate: e.target.value })}
            placeholder="Jan 2020"
          />
        </div>
        <div>
          <Label>End Date</Label>
          <Input
            value={content.endDate || ""}
            onChange={(e) => onChange({ ...content, endDate: e.target.value })}
            placeholder="Present"
          />
        </div>
      </div>
      <div>
        <Label>Description (one bullet per line)</Label>
        <Textarea
          value={content.description || ""}
          onChange={(e) => onChange({ ...content, description: e.target.value })}
          placeholder="- Built scalable web applications&#10;- Improved performance by 50%"
          rows={6}
        />
      </div>
    </div>
  )
}

function EducationEditor({ content, onChange }: { content: any; onChange: (content: any) => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Degree</Label>
          <Input
            value={content.degree || ""}
            onChange={(e) => onChange({ ...content, degree: e.target.value })}
            placeholder="Bachelor of Science"
          />
        </div>
        <div>
          <Label>Major</Label>
          <Input
            value={content.major || ""}
            onChange={(e) => onChange({ ...content, major: e.target.value })}
            placeholder="Computer Science"
          />
        </div>
        <div>
          <Label>School</Label>
          <Input
            value={content.school || ""}
            onChange={(e) => onChange({ ...content, school: e.target.value })}
            placeholder="MIT"
          />
        </div>
        <div>
          <Label>Year</Label>
          <Input
            value={content.year || ""}
            onChange={(e) => onChange({ ...content, year: e.target.value })}
            placeholder="2020"
          />
        </div>
      </div>
    </div>
  )
}

function SkillsEditor({ content, onChange }: { content: any; onChange: (content: any) => void }) {
  return (
    <div className="space-y-2">
      <Label>Skills (comma separated)</Label>
      <Textarea
        value={content.skills || ""}
        onChange={(e) => onChange({ ...content, skills: e.target.value })}
        placeholder="JavaScript, React, Node.js, Python"
        rows={4}
      />
    </div>
  )
}

function ProjectsEditor({ content, onChange }: { content: any; onChange: (content: any) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <Label>Project Name</Label>
        <Input
          value={content.name || ""}
          onChange={(e) => onChange({ ...content, name: e.target.value })}
          placeholder="E-commerce Platform"
        />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea
          value={content.description || ""}
          onChange={(e) => onChange({ ...content, description: e.target.value })}
          placeholder="Built a full-stack e-commerce platform..."
          rows={4}
        />
      </div>
    </div>
  )
}

function VolunteerEditor({ content, onChange }: { content: any; onChange: (content: any) => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Role</Label>
          <Input
            value={content.role || ""}
            onChange={(e) => onChange({ ...content, role: e.target.value })}
            placeholder="Volunteer Coordinator"
          />
        </div>
        <div>
          <Label>Organization</Label>
          <Input
            value={content.organization || ""}
            onChange={(e) => onChange({ ...content, organization: e.target.value })}
            placeholder="Local Food Bank"
          />
        </div>
        <div>
          <Label>Start Date</Label>
          <Input
            value={content.startDate || ""}
            onChange={(e) => onChange({ ...content, startDate: e.target.value })}
            placeholder="Jan 2022"
          />
        </div>
        <div>
          <Label>End Date</Label>
          <Input
            value={content.endDate || ""}
            onChange={(e) => onChange({ ...content, endDate: e.target.value })}
            placeholder="Present"
          />
        </div>
      </div>
      <div>
        <Label>Description (one bullet per line)</Label>
        <Textarea
          value={content.description || ""}
          onChange={(e) => onChange({ ...content, description: e.target.value })}
          placeholder="- Organized community food drives&#10;- Coordinated 50+ volunteers"
          rows={4}
        />
      </div>
    </div>
  )
}

function CertificationsEditor({ content, onChange }: { content: any; onChange: (content: any) => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Certification Name</Label>
          <Input
            value={content.name || ""}
            onChange={(e) => onChange({ ...content, name: e.target.value })}
            placeholder="AWS Certified Solutions Architect"
          />
        </div>
        <div>
          <Label>Issuing Organization</Label>
          <Input
            value={content.issuer || ""}
            onChange={(e) => onChange({ ...content, issuer: e.target.value })}
            placeholder="Amazon Web Services"
          />
        </div>
        <div>
          <Label>Date Obtained</Label>
          <Input
            value={content.date || ""}
            onChange={(e) => onChange({ ...content, date: e.target.value })}
            placeholder="May 2023"
          />
        </div>
        <div>
          <Label>Expiration (if applicable)</Label>
          <Input
            value={content.expiration || ""}
            onChange={(e) => onChange({ ...content, expiration: e.target.value })}
            placeholder="May 2026"
          />
        </div>
      </div>
    </div>
  )
}

function LanguagesEditor({ content, onChange }: { content: any; onChange: (content: any) => void }) {
  return (
    <div className="space-y-2">
      <Label>Languages (format: Language - Proficiency Level, one per line)</Label>
      <Textarea
        value={content.languages || ""}
        onChange={(e) => onChange({ ...content, languages: e.target.value })}
        placeholder="English - Native&#10;Spanish - Professional Working Proficiency&#10;French - Conversational"
        rows={6}
      />
      <p className="text-xs text-muted-foreground">
        Example proficiency levels: Native, Fluent, Professional Working Proficiency, Conversational, Basic
      </p>
    </div>
  )
}

function AwardsEditor({ content, onChange }: { content: any; onChange: (content: any) => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Award Name</Label>
          <Input
            value={content.name || ""}
            onChange={(e) => onChange({ ...content, name: e.target.value })}
            placeholder="Employee of the Year"
          />
        </div>
        <div>
          <Label>Date Received</Label>
          <Input
            value={content.date || ""}
            onChange={(e) => onChange({ ...content, date: e.target.value })}
            placeholder="December 2023"
          />
        </div>
      </div>
      <div>
        <Label>Description</Label>
        <Textarea
          value={content.description || ""}
          onChange={(e) => onChange({ ...content, description: e.target.value })}
          placeholder="Recognized for exceptional performance and leadership..."
          rows={3}
        />
      </div>
    </div>
  )
}

function getTitleForType(type: ResumeSection["type"]): string {
  const titles: Record<string, string> = {
    experience: "Work Experience",
    education: "Education",
    skills: "Skills",
    projects: "Projects",
    certifications: "Certifications",
    languages: "Languages",
    volunteer: "Volunteer Experience",
    awards: "Awards & Achievements",
    custom: "Custom Section"
  }
  return titles[type] || "Custom Section"
}

function getDefaultContent(type: ResumeSection["type"]) {
  switch (type) {
    case "experience":
      return { title: "", company: "", startDate: "", endDate: "", description: "" }
    case "education":
      return { degree: "", major: "", school: "", year: "" }
    case "skills":
      return { skills: "" }
    case "projects":
      return { name: "", description: "", technologies: "" }
    case "volunteer":
      return { role: "", organization: "", startDate: "", endDate: "", description: "" }
    case "certifications":
      return { name: "", issuer: "", date: "", expiration: "" }
    case "languages":
      return { languages: "" }
    case "awards":
      return { name: "", date: "", description: "" }
    default:
      return {}
  }
}
