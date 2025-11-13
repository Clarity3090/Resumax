import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { ResumeUploader } from "@/components/dashboard/resume-uploader"
import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { CoverLetterUploader } from "@/components/dashboard/cover-letter-uploader"
import { HistoryList } from "@/components/dashboard/history-list"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, Upload } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { count: totalResumes } = await supabase
    .from("resumes")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)

  // Calculate average ATS score
  const { data: resumes } = await supabase
    .from("resumes")
    .select("ats_score")
    .eq("user_id", user.id)
    .not("ats_score", "is", null)

  const avgScore =
    resumes && resumes.length > 0
      ? Math.round(resumes.reduce((sum, r) => sum + (r.ats_score ?? 0), 0) / resumes.length)
      : 0

  const { data: recentResumes } = await supabase
    .from("resumes")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={{ email: user.email!, full_name: profile?.full_name }} />

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="space-y-8">
          {/* Welcome header */}
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {profile?.full_name?.split(" ")[0] || "there"}!</h1>
            <p className="mt-2 text-muted-foreground">Choose how you want to build your perfect resume</p>
          </div>

          <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Plan</p>
                <p className="text-xl font-bold capitalize">{profile?.subscription_tier ?? "free"} Plan</p>
              </div>
              {profile?.subscription_tier !== "premium" && profile?.subscription_tier !== "PREMIUM" && (
                <Button asChild variant="outline">
                  <Link href="/dashboard/upgrade">Upgrade Plan</Link>
                </Button>
              )}
            </div>
          </div>

          {/* Stats */}
          <DashboardStats
            totalResumes={totalResumes ?? 0}
            avgScore={avgScore}
            creditsRemaining={profile?.credits_remaining ?? 0}
            subscriptionTier={profile?.subscription_tier ?? "free"}
          />

          {/* Main action cards */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Resume Creator */}
            <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors">
              <CardContent className="p-8">
                <div className="flex flex-col items-start gap-4">
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <FileText className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-xl mb-2">Resume Creator</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Build professional resumes from scratch with our drag-and-drop editor
                    </p>
                  </div>
                  <Button asChild className="w-full" size="lg">
                    <Link href="/dashboard/creator">Create New Resume</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Resume Analyzer */}
            <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors">
              <CardContent className="p-8">
                <div className="flex flex-col items-start gap-4">
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Upload className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-xl mb-2">Resume Analyzer</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Upload your existing resume to get instant ATS scores and AI-powered improvements
                    </p>
                  </div>
                  <ResumeUploader
                    userId={user.id}
                    creditsRemaining={profile?.credits_remaining ?? 0}
                    subscriptionTier={profile?.subscription_tier ?? "free"}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <CoverLetterUploader userId={user.id} subscriptionTier={profile?.subscription_tier ?? "free"} />

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Recent Analyses</h2>
              <Button variant="link" asChild>
                <Link href="/dashboard/history">View All →</Link>
              </Button>
            </div>
            <HistoryList resumes={recentResumes || []} />
          </div>
        </div>
      </main>
    </div>
  )
}
