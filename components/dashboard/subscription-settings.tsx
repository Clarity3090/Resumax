"use client"

import { Button } from "@/components/ui/button"
import { CreditCard, Zap, AlertCircle } from "lucide-react"
import Link from "next/link"
import { cancelSubscription } from "@/app/actions/cancel-subscription"
import { useState } from "react"

interface SubscriptionSettingsProps {
  subscriptionTier: string
  creditsRemaining: number
  stripeCustomerId?: string
  userId: string
}

export function SubscriptionSettings({
  subscriptionTier,
  creditsRemaining,
  stripeCustomerId,
  userId,
}: SubscriptionSettingsProps) {
  const [isCanceling, setIsCanceling] = useState(false)
  const [cancelError, setCancelError] = useState("")
  const [cancelSuccess, setCancelSuccess] = useState("")

  const handleCancelSubscription = async () => {
    if (
      !confirm(
        "Are you sure you want to cancel your subscription? You'll lose access to premium features at the end of your billing period.",
      )
    ) {
      return
    }

    setIsCanceling(true)
    setCancelError("")
    setCancelSuccess("")

    console.log("[v0] Canceling subscription for user:", userId)
    const result = await cancelSubscription(userId)
    console.log("[v0] Cancel subscription result:", result)

    if (result.success) {
      setCancelSuccess(result.message || "Subscription canceled successfully")
    } else {
      setCancelError(result.error || "Failed to cancel subscription")
    }

    setIsCanceling(false)
  }

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <h2 className="text-xl font-semibold text-card-foreground">Subscription & Billing</h2>
      <p className="mt-1 text-sm text-muted-foreground">Manage your subscription plan and billing</p>

      <div className="mt-6 space-y-6">
        <div className="flex items-center justify-between rounded-lg border border-border bg-secondary p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
              <Zap className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="font-medium capitalize text-foreground">{subscriptionTier} Plan</p>
              <p className="text-sm text-muted-foreground">
                {creditsRemaining === -1 ? "Unlimited resume credits" : `${creditsRemaining} credits remaining`}
              </p>
            </div>
          </div>

          {subscriptionTier === "free" && (
            <Button asChild>
              <Link href="/dashboard/upgrade">Upgrade Plan</Link>
            </Button>
          )}
        </div>

        {subscriptionTier !== "free" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Billing is managed through Stripe</span>
            </div>

            {cancelSuccess && (
              <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700">
                {cancelSuccess}
              </div>
            )}

            {cancelError && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700">
                {cancelError}
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <Link href="/dashboard/upgrade">Change Plan</Link>
              </Button>
              <Button
                variant="outline"
                className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 bg-transparent"
                onClick={handleCancelSubscription}
                disabled={isCanceling}
              >
                {isCanceling ? "Canceling..." : "Cancel Subscription"}
              </Button>
            </div>

            <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-yellow-700 mt-0.5" />
                <p className="text-xs text-yellow-700">
                  Canceling will downgrade you to the Free plan at the end of your billing period. You'll keep your
                  current benefits until then.
                </p>
              </div>
            </div>
          </div>
        )}

        {subscriptionTier === "free" && (
          <div className="rounded-lg border border-accent/50 bg-accent/10 p-4">
            <h3 className="font-semibold text-foreground">Upgrade for More Features</h3>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li>• More resume credits per month</li>
              <li>• Advanced AI analysis with specific feedback</li>
              <li>• Priority support</li>
              <li>• Custom templates and cover letter tips</li>
            </ul>
            <Button className="mt-4" asChild>
              <Link href="/dashboard/upgrade">View Plans</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
