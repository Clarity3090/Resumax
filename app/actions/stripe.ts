"use server"

import { stripe, STRIPE_ENABLED } from "@/lib/stripe"
import { PRODUCTS } from "@/lib/products"
import { createClient } from "@/lib/supabase/server"
import { headers } from "next/headers"

export async function startCheckoutSession(productId: string) {
  try {
    console.log("[RM] Starting checkout session for product:", productId)

    if (!STRIPE_ENABLED) {
      throw new Error("Stripe is not configured. Please add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to your environment variables.")
    }

    const product = PRODUCTS.find((p) => p.id === productId)

    if (!product) {
      console.error("[RM] Product not found:", productId)
      throw new Error(`Product with id "${productId}" not found`)
    }

    if (product.priceInCents === 0) {
      console.error("[RM] Cannot create checkout for free product")
      throw new Error("Cannot create checkout for free product")
    }

    const supabase = await createClient()
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error("[RM] User not authenticated:", userError)
      throw new Error("User not authenticated")
    }

    console.log("[RM] User authenticated:", user.id)

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("email, stripe_customer_id")
      .eq("id", user.id)
      .single()

    if (profileError || !profile) {
      console.error("[RM] User profile not found:", profileError)
      throw new Error("User profile not found")
    }

    console.log("[RM] User profile found:", profile.email)

    const headersList = await headers()
    const host = headersList.get("host") || "localhost:3000"
    const protocol = host.includes("localhost") ? "http" : "https"
    const baseUrl = process.env.NEXT_PUBLIC_URL || `${protocol}://${host}`

    console.log("[RM] Creating Stripe session with base URL:", baseUrl)

    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      redirect_on_completion: "if_required",
      customer_email: profile.email,
      metadata: {
        user_id: user.id,
        product_id: productId,
      },
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: product.name,
              description: product.description,
            },
            unit_amount: product.priceInCents,
            recurring: {
              interval: "month",
            },
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      return_url: `${baseUrl}/dashboard/upgrade?session_id={CHECKOUT_SESSION_ID}`,
    })

    console.log("[RM] Stripe session created successfully:", session.id)
    console.log("[RM] Client secret generated")

    if (!session.client_secret) {
      console.error("[RM] No client secret in session response")
      throw new Error("Failed to create checkout session")
    }

    return session.client_secret
  } catch (error) {
    console.error("[RM] Error in startCheckoutSession:", error)
    throw error
  }
}
