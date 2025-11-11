import { FileText, TrendingUp, Zap } from "lucide-react"

interface DashboardStatsProps {
  totalResumes: number
  avgScore: number
  creditsRemaining: number
  subscriptionTier: string
}

export function DashboardStats({ totalResumes, avgScore, creditsRemaining, subscriptionTier }: DashboardStatsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="rounded-lg border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <FileText className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Resumes</p>
            <p className="text-3xl font-bold text-foreground">{totalResumes}</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <TrendingUp className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Avg ATS Score</p>
            <p className="text-3xl font-bold text-foreground">{avgScore > 0 ? `${avgScore}%` : "—"}</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <Zap className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Credits Left</p>
            <p className="text-3xl font-bold text-foreground">{creditsRemaining === -1 ? "∞" : creditsRemaining}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
