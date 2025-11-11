"use client"

import { useCallback, useEffect, useState } from "react"
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"
import { CheckCircle, Loader2, AlertCircle } from "lucide-react"
import { startCheckoutSession } from "@/app/actions/stripe"
import { Button } from "@/components/ui/button"
import { useRouter, useSearchParams } from "next/navigation"

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export default function Checkout({ productId }: { productId: string }) {
  const [checkoutComplete, setCheckoutComplete] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()

  const startCheckoutSessionForProduct = useCallback(async () => {
    try {
      console.log("[RM] Fetching client secret for product:", productId)
      const clientSecret = await startCheckoutSession(productId)
      console.log("[RM] Client secret received successfully")
      return clientSecret
    } catch (err) {
      console.error("[RM] Error fetching client secret:", err)
      setError(err instanceof Error ? err.message : "Failed to start checkout")
      throw err
    }
  }, [productId])

  useEffect(() => {
    const checkStatus = async () => {
      const sessionId = searchParams.get("session_id")

      if (sessionId) {
        setIsVerifying(true)
        console.log("[RM] Checkout session completed:", sessionId)

        // Wait a moment for webhook to process
        await new Promise((resolve) => setTimeout(resolve, 2000))

        setIsVerifying(false)
        setCheckoutComplete(true)
      }
    }

    checkStatus()
  }, [searchParams])

  if (error) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <AlertCircle className="h-8 w-8 text-red-600" />
        </div>
        <h2 className="mb-2 text-2xl font-bold text-foreground">Checkout Error</h2>
        <p className="mb-6 text-muted-foreground">{error}</p>
        <Button
          onClick={() => {
            setError(null)
            router.refresh()
          }}
          className="w-full"
        >
          Try Again
        </Button>
      </div>
    )
  }

  if (isVerifying) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
        <h2 className="mt-4 text-xl font-bold text-foreground">Verifying Payment...</h2>
        <p className="mt-2 text-muted-foreground">Please wait while we confirm your upgrade.</p>
      </div>
    )
  }

  if (checkoutComplete) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="mb-2 text-2xl font-bold text-foreground">Upgrade Successful!</h2>
        <p className="mb-6 text-muted-foreground">
          Your plan has been upgraded and credits have been added to your account.
        </p>
        <Button
          onClick={() => {
            router.push("/dashboard")
            router.refresh()
          }}
          className="w-full"
        >
          Go to Dashboard
        </Button>
      </div>
    )
  }

  return (
    <div id="checkout">
      <EmbeddedCheckoutProvider stripe={stripePromise} options={{ fetchClientSecret: startCheckoutSessionForProduct }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  )
}
