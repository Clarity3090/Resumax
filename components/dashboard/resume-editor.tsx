"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Save, ArrowLeft } from "lucide-react"
import { updateResume } from "@/app/actions/created-resume"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { ResumePDFPreview } from "./resume-pdf-preview"
import Link from "next/link"

interface ResumeSection {
  id: string
  type: "experience" | "education" | "skills" | "projects" | "custom"
  title: string
  content: any
}

export function ResumeEditor({ resume }: { resume: any }) {
  const [personalInfo, setPersonalInfo] = useState(resume.personal_info || {})
  const [sections, setSections] = useState<ResumeSection[]>(resume.sections || [])
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSave = async () => {
    setSaving(true)
    const result = await updateResume(resume.id, { personal_info: personalInfo, sections })
    setSaving(false)

    if (result.error) {
      toast({ title: "Failed to save", description: result.error, variant: "destructive" })
      return
    }

    toast({ title: "Resume saved successfully!" })
  }

  const addSection = (type: ResumeSection["type"]) => {
    const newSection: ResumeSection = {
      id: Date.now().toString(),
      type,
      title: type.charAt(0).toUpperCase() + type.slice(1),
      content: getDefaultContent(type),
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
              {saving ? "Saving..." : "Save"}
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
                onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                placeholder="(555) 123-4567"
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
}: {
  section: ResumeSection
  isEditing: boolean
  onEdit: () => void
  onUpdate: (updates: Partial<ResumeSection>) => void
  onDelete: () => void
  onClose: () => void
}) {
  const [localContent, setLocalContent] = useState(section.content)

  useEffect(() => {
    setLocalContent(section.content)
  }, [section.content, isEditing])

  const handleContentChange = (newContent: any) => {
    setLocalContent(newContent)
    onUpdate({ content: newContent })
  }

  if (!isEditing) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">{section.title}</h3>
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
          {section.type === "experience" && localContent.title && (
            <p>
              {localContent.title} at {localContent.company}
            </p>
          )}
          {section.type === "education" && localContent.degree && (
            <p>
              {localContent.degree} in {localContent.major}
            </p>
          )}
          {section.type === "skills" && localContent.skills && <p>{localContent.skills.slice(0, 50)}...</p>}
          {section.type === "projects" && localContent.name && <p>{localContent.name}</p>}
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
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

        {section.type === "experience" && <ExperienceEditor content={localContent} onChange={handleContentChange} />}
        {section.type === "education" && <EducationEditor content={localContent} onChange={handleContentChange} />}
        {section.type === "skills" && <SkillsEditor content={localContent} onChange={handleContentChange} />}
        {section.type === "projects" && <ProjectsEditor content={localContent} onChange={handleContentChange} />}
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

function getDefaultContent(type: ResumeSection["type"]) {
  switch (type) {
    case "experience":
      return { title: "", company: "", startDate: "", endDate: "", description: "" }
    case "education":
      return { degree: "", major: "", school: "", year: "" }
    case "skills":
      return { skills: "" }
    case "projects":
      return { name: "", description: "" }
    default:
      return {}
  }
}
