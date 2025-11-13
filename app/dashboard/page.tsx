import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { ResumeUploader } from "@/components/dashboard/resume-uploader"
import { ResumeList } from "@/components/dashboard/resume-list"
import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { CoverLetterUploader } from "@/components/dashboard/cover-letter-uploader"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { FileText } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: resumes } = await supabase
    .from("resumes")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  const { count: totalResumes } = await supabase
    .from("resumes")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)

  // Calculate average ATS score
  const resumesWithScores = resumes?.filter((r) => r.ats_score !== null) ?? []
  const avgScore =
    resumesWithScores.length > 0
      ? Math.round(resumesWithScores.reduce((sum, r) => sum + (r.ats_score ?? 0), 0) / resumesWithScores.length)
      : 0

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={{ email: user.email!, full_name: profile?.full_name }} />

      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="space-y-10">
          {/* Header section */}
          <div className="animate-fadeInUp">
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              Welcome back, {profile?.full_name?.split(" ")[0] || "there"}!
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">
              Upload your resume to get an instant ATS score and personalized recommendations
            </p>
          </div>

          {/* Resume Creator CTA button */}
          <div className="animate-fadeInUp">
            <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="flex items-center justify-between p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Resume Creator</h3>
                    <p className="text-sm text-muted-foreground">
                      Build professional resumes from scratch with our easy editor
                    </p>
                  </div>
                </div>
                <Button asChild size="lg">
                  <Link href="/dashboard/creator">
                    <FileText className="h-5 w-5 mr-2" />
                    Create Resume
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Stats section */}
          <div className="animate-fadeInUp">
            <DashboardStats
              totalResumes={totalResumes ?? 0}
              avgScore={avgScore}
              creditsRemaining={profile?.credits_remaining ?? 0}
              subscriptionTier={profile?.subscription_tier ?? "free"}
            />
          </div>

          {/* Main content grid */}
          <div className="grid gap-8 lg:grid-cols-3 animate-fadeInUp">
            <div className="lg:col-span-2 space-y-8">
              <ResumeUploader
                userId={user.id}
                creditsRemaining={profile?.credits_remaining ?? 0}
                subscriptionTier={profile?.subscription_tier ?? "free"}
              />

              {/* Cover letter uploader */}
              <CoverLetterUploader userId={user.id} subscriptionTier={profile?.subscription_tier ?? "free"} />
            </div>

            {/* Plan info card */}
            <div className="space-y-4 animate-fadeInUp">
              <div className="rounded-lg border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="font-semibold text-foreground text-lg">Your Plan</h3>
                <p className="mt-3 text-3xl font-bold capitalize text-primary">
                  {profile?.subscription_tier ?? "Free"}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {profile?.credits_remaining === -1
                    ? "Unlimited credits"
                    : `${profile?.credits_remaining ?? 0} credits remaining`}
                </p>
                <Button variant="outline" className="w-full mt-4 bg-transparent" asChild>
                  <Link href="/dashboard/upgrade">View Plans</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Recent analyses section */}
          <div className="animate-fadeInUp">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">Recent Analyses</h2>
              <Button variant="link" asChild>
                <Link href="/dashboard/history">View All</Link>
              </Button>
            </div>
            <ResumeList resumes={resumes ?? []} />
          </div>
        </div>
      </main>
    </div>
  )
}
