import { createClient } from "@/lib/supabase/server"
import { Hero } from "@/components/hero"
import { Features } from "@/components/features"
import { Pricing } from "@/components/pricing"
import { Footer } from "@/components/footer"
import { WaitlistSection } from "@/components/waitlist-section"
import { CompaniesCarousel } from "@/components/auth/companies-carousel"
import { Button } from "@/components/ui/button"
import { FileEdit, Sparkles } from 'lucide-react'
import Link from "next/link"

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
      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <CompaniesCarousel />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 lg:px-8">
        <div className="rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5 p-8 sm:p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -z-10" />

          <div className="flex justify-center mb-3 sm:mb-4">
            <div className="flex items-center gap-2 rounded-full bg-primary/20 px-3 sm:px-4 py-1.5 border border-primary/30">
              <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
              <span className="text-xs sm:text-sm font-semibold text-primary">New Feature</span>
            </div>
          </div>

          <div className="flex justify-center mb-3 sm:mb-4">
            <FileEdit className="h-12 w-12 sm:h-16 sm:w-16 text-primary" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 sm:mb-3">Resume Creator</h2>
          <p className="text-muted-foreground text-sm sm:text-base lg:text-lg max-w-2xl mx-auto mb-4 sm:mb-6 px-4">
            Build professional, ATS-optimized resumes from scratch with our AI-powered resume builder. Choose from
            premium templates and get real-time suggestions as you write.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4">
            <Button size="lg" className="min-w-[180px] sm:min-w-[200px] w-full sm:w-auto" asChild>
              <Link href="/dashboard/creator">Build My Resume</Link>
            </Button>
            <Button size="lg" variant="outline" className="min-w-[180px] sm:min-w-[200px] bg-transparent w-full sm:w-auto" asChild>
              <Link href="/auth/signup">Start Analyzing Resumes</Link>
            </Button>
          </div>
        </div>
      </div>

      <Features />
      <Pricing />
      <Footer />
    </div>
  )
}
