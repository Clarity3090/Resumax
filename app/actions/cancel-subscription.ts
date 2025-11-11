"use server"

import { createClient } from "@/lib/supabase/server"
import { stripe } from "@/lib/stripe"

export async function cancelSubscription(userId: string) {
  try {
    const supabase = await createClient()

    const { data: profile } = await supabase
      .from("profiles")
      .select("stripe_customer_id, subscription_tier")
      .eq("id", userId)
      .single()

    if (!profile?.stripe_customer_id) {
      return { success: false, error: "No active subscription found" }
    }

    // Get active subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: profile.stripe_customer_id,
      status: "active",
      limit: 1,
    })

    if (subscriptions.data.length === 0) {
      return { success: false, error: "No active subscription to cancel" }
    }

    // Cancel the subscription at period end
    await stripe.subscriptions.update(subscriptions.data[0].id, {
      cancel_at_period_end: true,
    })

    return { success: true, message: "Subscription will be canceled at the end of the billing period" }
  } catch (error: any) {
    return { success: false, error: error?.message || "Failed to cancel subscription" }
  }
}
