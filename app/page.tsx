import { createClient } from "@/lib/supabase/server"
import { Hero } from "@/components/hero"
import { Features } from "@/components/features"
import { Pricing } from "@/components/pricing"
import { Footer } from "@/components/footer"
import { WaitlistSection } from "@/components/waitlist-section"
import { CompaniesCarousel } from "@/components/auth/companies-carousel"
import { Badge } from "@/components/ui/badge"
import { Sparkles } from "lucide-react"

export default async function HomePage() {
  const supabase = await createClient()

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

      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-12 text-center">
          <div className="flex justify-center mb-4">
            <Badge variant="default" className="bg-primary/20 text-primary border-primary/30">
              <Sparkles className="h-3 w-3 mr-1" />
              Coming Soon
            </Badge>
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-3">Resume Creator</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Build professional, ATS-optimized resumes from scratch with our AI-powered resume builder. Choose from
            premium templates and get real-time suggestions as you write.
          </p>
        </div>
      </div>

      <Features />
      <Pricing />
      <Footer />
    </div>
  )
}
