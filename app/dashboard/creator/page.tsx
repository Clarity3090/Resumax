import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { CreatedResumesList } from "@/components/dashboard/created-resumes-list"

export default async function ResumeCreatorPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: createdResumes } = await supabase
    .from("created_resumes")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={{ email: user.email!, full_name: profile?.full_name }} />

      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-foreground">Resume Creator</h1>
              <p className="mt-3 text-lg text-muted-foreground">
                Build professional, ATS-optimized resumes with our easy-to-use editor
              </p>
            </div>
          </div>

          <CreatedResumesList resumes={createdResumes ?? []} />
        </div>
      </main>
    </div>
  )
}
