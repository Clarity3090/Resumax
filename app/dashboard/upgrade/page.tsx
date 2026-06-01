import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { UpgradePricing } from "@/components/dashboard/upgrade-pricing"
import { STRIPE_ENABLED } from "@/lib/stripe"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function UpgradePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const hasPremium = profile?.subscription_tier === "premium" || profile?.subscription_tier === "PREMIUM"

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={{ email: user.email!, full_name: profile?.full_name }} />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="space-y-8">
          {hasPremium ? (
            <div className="text-center space-y-4">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">You're on Premium! 🎉</h1>
              <p className="text-muted-foreground">You already have access to all features</p>
              <Button asChild size="lg">
                <Link href="/dashboard">Back to Dashboard</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="text-center">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Upgrade Your Plan</h1>
                <p className="mt-2 text-muted-foreground">Get more credits and advanced features</p>
              </div>
              <UpgradePricing currentTier={profile?.subscription_tier ?? "free"} stripeEnabled={STRIPE_ENABLED} />
            </>
          )}
        </div>
      </main>
    </div>
  )
}
