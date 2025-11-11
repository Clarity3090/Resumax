import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { HistoryList } from "@/components/dashboard/history-list"

export default async function HistoryPage() {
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

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={{ email: user.email!, full_name: profile?.full_name }} />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Analysis History</h1>
            <p className="mt-2 text-muted-foreground">View all your previous resume analyses</p>
          </div>

          <HistoryList resumes={resumes ?? []} />
        </div>
      </main>
    </div>
  )
}
