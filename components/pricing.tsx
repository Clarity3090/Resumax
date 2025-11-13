import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PRODUCTS } from "@/lib/products"
import Link from "next/link"

export function Pricing() {
  return (
    <section id="pricing" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">
            Start free forever, upgrade when you need more
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-3">
          {PRODUCTS.map((product) => (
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
                  <span className="text-sm text-muted-foreground">{product.id === "free" ? "/forever" : "/month"}</span>
                </div>

                <Button className="mt-6" variant={product.popular ? "default" : "outline"} asChild>
                  <Link href={product.id === "free" ? "/auth/signup" : "/auth/signup"}>
                    {product.id === "free" ? "Get Started" : "Get Started"}
                  </Link>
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
          ))}
        </div>
      </div>
    </section>
  )
}
