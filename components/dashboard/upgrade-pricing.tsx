"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PRODUCTS } from "@/lib/products"
import Checkout from "@/components/checkout"
import { useRouter } from "next/navigation"

interface UpgradePricingProps {
  currentTier: string
}

export function UpgradePricing({ currentTier }: UpgradePricingProps) {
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
          ← Back to plans
        </Button>
        <Checkout productId={selectedProduct} />
      </div>
    )
  }

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-3">
      {PRODUCTS.map((product) => {
        const isCurrent = product.id === currentTier
        const isDowngrade =
          (currentTier === "premium" && product.id !== "premium") || (currentTier === "pro" && product.id === "free")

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
                <span className="text-4xl font-bold text-foreground">${(product.priceInCents / 100).toFixed(2)}</span>
                <span className="text-sm text-muted-foreground">/month</span>
              </div>

              <Button
                className="mt-6"
                variant={product.popular ? "default" : "outline"}
                disabled={isCurrent || isDowngrade || product.id === "free"}
                onClick={() => product.id !== "free" && setSelectedProduct(product.id)}
              >
                {isCurrent
                  ? "Current Plan"
                  : isDowngrade
                    ? "Contact Support"
                    : product.id === "free"
                      ? "Free Plan"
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
  )
}
