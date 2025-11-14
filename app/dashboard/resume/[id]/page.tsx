import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ResumeAnalysisView } from "@/components/dashboard/resume-analysis-view";

interface ResumeDetailPageProps {
  params: { id: string };
}

export default async function ResumeDetailPage({ params }: ResumeDetailPageProps) {
  const { id } = params;
  const supabase = createClient();

  const {
    data: user,
    error: userError
  } = await supabase.auth.getUser();

  if (!user || userError) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: resume } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!resume) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={{ email: user.email!, full_name: profile?.full_name }} />
      <main className="mx-auto max-w-7xl px-6 py-8">
        <ResumeAnalysisView resume={resume} />
      </main>
    </div>
  );
}
