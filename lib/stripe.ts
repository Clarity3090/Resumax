import "server-only"

import Stripe from "stripe"

// Stripe is optional — the app works without it, just the upgrade flow is disabled.
export const STRIPE_ENABLED = !!(process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)

// Only instantiate Stripe if the key is present to avoid runtime crashes
export const stripe = STRIPE_ENABLED
  ? new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2025-04-30.basil",
    })
  : (null as unknown as Stripe)
