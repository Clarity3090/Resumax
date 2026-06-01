"use client"

import { useState } from "react"
import { Check, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PRODUCTS } from "@/lib/products"
import Checkout from "@/components/checkout"
import { useRouter } from "next/navigation"

interface UpgradePricingProps {
  currentTier: string
  stripeEnabled?: boolean
}

export function UpgradePricing({ currentTier, stripeEnabled = true }: UpgradePricingProps) {
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null)
  const router = useRouter()

  if (selectedProduct) {
    return (
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => {
            setSelectedProduct(null)
            router.refresh()
          }}
          className="mb-4"
        >
          &larr; Back to plans
        </Button>
        <Checkout productId={selectedProduct} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {!stripeEnabled && (
        <div className="mx-auto max-w-2xl rounded-lg border border-yellow-300 bg-yellow-50 dark:bg-yellow-950/20 dark:border-yellow-800 p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-sm text-yellow-800 dark:text-yellow-200">
              Stripe payments not configured
            </p>
            <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
              Add{" "}
              <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">STRIPE_SECRET_KEY</code> and{" "}
              <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">
                NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
              </code>{" "}
              in your project settings to enable payments.
            </p>
          </div>
        </div>
      )}

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-3">
        {PRODUCTS.map((product) => {
          const isCurrent = product.id === currentTier
          const isDowngrade =
            (currentTier === "premium" && product.id !== "premium") ||
            (currentTier === "pro" && product.id === "free")

          return (
            <div
              key={product.id}
              className={`relative rounded-2xl border transition-all duration-300 hover:shadow-lg ${
                product.popular ? "border-accent bg-accent/5" : "border-border bg-card"
              } p-8`}
            >
              {product.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-accent px-4 py-1 text-sm font-semibold text-accent-foreground">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="flex flex-col">
                <h3 className="text-xl font-semibold text-foreground">{product.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{product.description}</p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-foreground">
                    ${(product.priceInCents / 100).toFixed(2)}
                  </span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>

                <Button
                  className="mt-6"
                  variant={product.popular ? "default" : "outline"}
                  disabled={
                    isCurrent ||
                    isDowngrade ||
                    product.id === "free" ||
                    (!stripeEnabled && product.id !== "free")
                  }
                  onClick={() => {
                    if (product.id !== "free" && stripeEnabled) {
                      setSelectedProduct(product.id)
                    }
                  }}
                >
                  {isCurrent
                    ? "Current Plan"
                    : isDowngrade
                      ? "Contact Support"
                      : product.id === "free"
                        ? "Free Plan"
                        : !stripeEnabled
                          ? "Stripe Required"
                          : "Upgrade Now"}
                </Button>

                <ul className="mt-8 space-y-3">
                  {product.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className="h-5 w-5 shrink-0 text-accent" />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
