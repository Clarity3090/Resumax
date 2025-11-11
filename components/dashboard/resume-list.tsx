import { FileText, Calendar, ArrowRight } from "lucide-react"
import Link from "next/link"

interface Resume {
  id: string
  file_name: string
  ats_score: number | null
  created_at: string
}

interface ResumeListProps {
  resumes: Resume[]
}

export function ResumeList({ resumes }: ResumeListProps) {
  if (!resumes.length) {
    return (
      <div className="rounded-lg border border-border bg-card p-16 text-center shadow-sm">
        <div className="flex justify-center mb-4">
          <div className="rounded-lg bg-primary/10 p-4">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>
        <h3 className="text-lg font-semibold text-foreground">No resumes yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">Upload your first resume to get started</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {resumes.map((resume) => (
        <Link
          key={resume.id}
          href={`/dashboard/resume/${resume.id}`}
          className="group rounded-lg border border-border bg-card p-5 shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-200"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0 mt-1">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="truncate font-semibold text-foreground group-hover:text-primary transition-colors">
                  {resume.file_name}
                </h3>
                <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>{new Date(resume.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
          </div>

          {resume.ats_score !== null && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="font-medium text-muted-foreground">ATS Score</span>
                <span className="text-lg font-bold text-primary">{resume.ats_score}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full bg-primary transition-all" style={{ width: `${resume.ats_score}%` }} />
              </div>
            </div>
          )}
        </Link>
      ))}
    </div>
  )
}
