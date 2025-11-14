import { createClient } from "@/lib/supabase/server"
import { redirect } from 'next/navigation'
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { ResumeEditor } from "@/components/dashboard/resume-editor"

export default async function ResumeEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  console.log("[RM] ResumeEditorPage: Loading editor for resume ID:", id)
  
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    console.log("[RM] ResumeEditorPage: No user found, redirecting to login")
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  console.log("[RM] ResumeEditorPage: Fetching resume from database")
  const { data: resume, error } = await supabase
    .from("created_resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (error) {
    console.log("[RM] ResumeEditorPage: Database error:", error)
  }

  if (!resume) {
    console.log("[RM] ResumeEditorPage: Resume not found, redirecting back")
    redirect("/dashboard/creator")
  }

  console.log("[RM] ResumeEditorPage: Resume loaded successfully:", resume.title)

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={{ email: user.email!, full_name: profile?.full_name }} />
      <div className="lg:hidden">
        <ResumeEditor 
          resume={resume} 
          isMobile={true} 
          userId={user.id}
          creditsRemaining={profile?.credits_remaining ?? 0}
        />
      </div>
      <div className="hidden lg:block">
        <ResumeEditor 
          resume={resume} 
          isMobile={false}
          userId={user.id}
          creditsRemaining={profile?.credits_remaining ?? 0}
        />
      </div>
    </div>
  )
}
