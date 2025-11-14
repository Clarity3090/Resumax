import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { ResumeEditor } from "@/components/dashboard/resume-editor"

export default async function ResumeEditorPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (profileError) {
    console.error("[RM] ResumeEditorPage: Error fetching profile:", profileError)
    redirect("/dashboard")
  }

  const { data: resume, error: resumeError } = await supabase
    .from("created_resumes")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single()

  if (resumeError) {
    console.error("[RM] ResumeEditorPage: Error fetching resume:", {
      error: resumeError,
      resumeId: params.id,
      userId: user.id,
    })
    redirect("/dashboard/creator")
  }

  if (!resume) {
    console.warn("[RM] ResumeEditorPage: Resume not found:", params.id)
    redirect("/dashboard/creator")
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={{ email: user.email!, full_name: profile?.full_name }} />
      <ResumeEditor resume={resume} />
    </div>
  )
}
