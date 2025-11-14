"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, FileText, Pencil, Trash2 } from "lucide-react"
import { createResume, deleteResume } from "@/app/actions/created-resume"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface CreatedResume {
  id: string
  title: string
  created_at: string
  updated_at: string
}

export function CreatedResumesList({ resumes }: { resumes: CreatedResume[] }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleCreate = async () => {
    if (!title.trim()) {
      toast({ title: "Please enter a resume title", variant: "destructive" })
      return
    }

    setLoading(true)
    const result = await createResume(title)
    setLoading(false)

    if (result.error) {
      toast({ title: "Failed to create resume", description: result.error, variant: "destructive" })
      return
    }

    toast({ title: "Resume created successfully!" })
    setOpen(false)
    setTitle("")
    console.log("[RM] Navigating to editor:", result.data.id)
    router.replace(`/dashboard/creator/${result.data.id}`)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resume?")) return

    const result = await deleteResume(id)
    if (result.error) {
      toast({ title: "Failed to delete resume", description: result.error, variant: "destructive" })
      return
    }

    toast({ title: "Resume deleted successfully" })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="lg" className="gap-2">
            <Plus className="h-5 w-5" />
            Create New Resume
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Resume</DialogTitle>
            <DialogDescription>Give your resume a title to get started</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="title">Resume Title</Label>
              <Input
                id="title"
                placeholder="e.g., Software Engineer Resume"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
            </div>
            <Button onClick={handleCreate} disabled={loading} className="w-full">
              {loading ? "Creating..." : "Create Resume"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {resumes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No resumes yet</h3>
            <p className="text-muted-foreground mb-6">Create your first professional resume to get started</p>
            <Button onClick={() => setOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Your First Resume
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => {
            console.log("[RM] Rendering resume card for:", resume.id)
            return (
            <Card key={resume.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {resume.title}
                </CardTitle>
                <CardDescription>Last updated: {new Date(resume.updated_at).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button variant="outline" className="flex-1 bg-transparent" asChild>
                  <Link href={`/dashboard/creator/${resume.id}`}>
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit
                  </Link>
                </Button>
                <Button variant="outline" size="icon" onClick={() => handleDelete(resume.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
        </div>
      )}
    </div>
  )
}
