import { FileText, Calendar, TrendingUp } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { DeleteResumeButton } from "@/components/dashboard/delete-resume-button"

interface Resume {
  id: string
  file_name: string
  ats_score: number | null
  created_at: string
}

interface HistoryListProps {
  resumes: Resume[]
}

export function HistoryList({ resumes }: HistoryListProps) {
  if (!resumes.length) {
    return (
      <div className="rounded-lg border border-border bg-card p-12 text-center">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold text-card-foreground">No analyses yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">Upload your first resume to get started</p>
        <Button className="mt-4" asChild>
          <Link href="/dashboard">Go to Dashboard</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {resumes.map((resume) => (
        <div
          key={resume.id}
          className="flex items-center justify-between rounded-lg border border-border bg-card p-6 transition-colors hover:border-accent/50"
        >
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-accent/10">
              <FileText className="h-6 w-6 text-accent" />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="truncate font-semibold text-card-foreground">{resume.file_name}</h3>
              <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>{new Date(resume.created_at).toLocaleDateString()}</span>
                </div>
                {resume.ats_score !== null && (
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    <span>Score: {resume.ats_score}%</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href={`/dashboard/resume/${resume.id}`}>View Details</Link>
            </Button>
            <DeleteResumeButton resumeId={resume.id} />
          </div>
        </div>
      ))}
    </div>
  )
}
