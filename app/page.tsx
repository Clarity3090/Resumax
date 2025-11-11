import { createClient } from "@/lib/supabase/server"
import { Hero } from "@/components/hero"
import { Features } from "@/components/features"
import { Pricing } from "@/components/pricing"
import { Footer } from "@/components/footer"
import { WaitlistSection } from "@/components/waitlist-section"
import { CompaniesCarousel } from "@/components/auth/companies-carousel"

export default async function HomePage() {
  const supabase = await createClient()

  // Check if waitlist mode is enabled
  const { data: settings } = await supabase.from("app_settings").select("value").eq("key", "waitlist_mode").single()

  const isWaitlistMode = settings?.value === "true"

  if (isWaitlistMode) {
    return (
      <div className="min-h-screen bg-background">
        <WaitlistSection />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Hero />
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <CompaniesCarousel />
      </div>
      <Features />
      <Pricing />
      <Footer />
    </div>
  )
}
