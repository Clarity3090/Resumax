import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { createClient } from "@/lib/supabase/server"
import { PRODUCTS } from "@/lib/products"

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: Request) {
  const body = await request.text()
  const headersList = await headers()
  const signature = headersList.get("stripe-signature")!

  let event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error("[RM] Webhook signature verification failed:", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  const supabase = await createClient()

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object
        const customerId = session.customer as string
        const userId = session.metadata?.user_id
        const productId = session.metadata?.product_id

        console.log("[RM] Checkout completed for user:", userId, "product:", productId)

        if (!userId || !productId) {
          console.error("[RM] Missing user_id or product_id in metadata")
          break
        }

        const product = PRODUCTS.find((p) => p.id === productId)

        if (product) {
          console.log("[RM] Updating user with product:", product.name, "credits:", product.credits)

          const { data: currentProfile } = await supabase
            .from("profiles")
            .select("credits_remaining, subscription_tier")
            .eq("id", userId)
            .single()

          const newCredits = product.credits

          const { error } = await supabase
            .from("profiles")
            .update({
              subscription_tier: product.id,
              credits_remaining: newCredits,
              stripe_customer_id: customerId,
            })
            .eq("id", userId)

          if (error) {
            console.error("[RM] Error updating profile:", error)
          } else {
            console.log("[RM] Successfully updated profile. New credits:", newCredits)
          }
        }

        break
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object
        const customerId = subscription.customer as string

        if (subscription.status === "active") {
          const amount = subscription.items.data[0].price.unit_amount
          const product = PRODUCTS.find((p) => p.priceInCents === amount)

          if (product) {
            await supabase
              .from("profiles")
              .update({
                subscription_tier: product.id,
                credits_remaining: product.credits,
              })
              .eq("stripe_customer_id", customerId)
          }
        }

        break
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object
        const customerId = subscription.customer as string

        const freeProduct = PRODUCTS.find((p) => p.id === "free")
        await supabase
          .from("profiles")
          .update({
            subscription_tier: "free",
            credits_remaining: freeProduct?.credits || 3,
          })
          .eq("stripe_customer_id", customerId)

        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[RM] Webhook processing error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
