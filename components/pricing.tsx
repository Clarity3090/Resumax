import { Check } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { PRODUCTS } from "@/lib/products"
import Link from "next/link"

export function Pricing() {
  return (
    <section id="pricing" className="py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
            Simple, transparent pricing
          </h2>
          <p className="mt-3 sm:mt-4 text-pretty text-base sm:text-lg text-muted-foreground">
            Start free forever, upgrade when you need more
          </p>
        </div>

        <div className="mx-auto mt-12 sm:mt-16 grid max-w-5xl grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-3">
          {PRODUCTS.map((product) => (
            <div
              key={product.id}
              className={`relative rounded-2xl border transition-all duration-300 hover:shadow-lg ${
                product.popular ? "border-accent bg-accent/5" : "border-border bg-card"
              } p-6 sm:p-8`}
            >
              {product.popular && (
                <div className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-accent px-3 sm:px-4 py-1 text-xs sm:text-sm font-semibold text-accent-foreground">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="flex flex-col">
                <h3 className="text-lg sm:text-xl font-semibold text-foreground">{product.name}</h3>
                <p className="mt-2 text-xs sm:text-sm text-muted-foreground">{product.description}</p>

                <div className="mt-4 sm:mt-6 flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-bold text-foreground">${(product.priceInCents / 100).toFixed(2)}</span>
                  <span className="text-xs sm:text-sm text-muted-foreground">{product.id === "free" ? "/forever" : "/month"}</span>
                </div>

                <Button className="mt-4 sm:mt-6" variant={product.popular ? "default" : "outline"} asChild>
                  <Link href={product.id === "free" ? "/auth/signup" : "/auth/signup"}>
                    {product.id === "free" ? "Get Started" : "Get Started"}
                  </Link>
                </Button>

                <ul className="mt-6 sm:mt-8 space-y-2 sm:space-y-3">
                  {product.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 sm:gap-3">
                      <Check className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-accent mt-0.5" />
                      <span className="text-xs sm:text-sm text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
