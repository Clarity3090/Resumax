import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { ProfileSettings } from "@/components/dashboard/profile-settings"
import { SubscriptionSettings } from "@/components/dashboard/subscription-settings"

export default async function SettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={{ email: user.email!, full_name: profile?.full_name }} />

      <main className="mx-auto max-w-4xl px-6 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
            <p className="mt-2 text-muted-foreground">Manage your account settings and subscription</p>
          </div>

          <ProfileSettings
            userId={user.id}
            profile={{
              email: user.email!,
              full_name: profile?.full_name ?? "",
            }}
          />

          <SubscriptionSettings
            subscriptionTier={profile?.subscription_tier ?? "free"}
            creditsRemaining={profile?.credits_remaining ?? 0}
            stripeCustomerId={profile?.stripe_customer_id}
            userId={user.id}
          />
        </div>
      </main>
    </div>
  )
}
