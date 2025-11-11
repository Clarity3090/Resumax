import { SignupForm } from "@/components/auth/signup-form"
import { CompaniesCarousel } from "@/components/auth/companies-carousel"
import { BackButton } from "@/components/auth/back-button"
import Link from "next/link"

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md animate-fadeInUp">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div />
            <BackButton />
          </div>

          <div className="text-center space-y-2">
            <Link href="/" className="inline-block">
              <span className="text-3xl font-bold text-primary">Resumax</span>
            </Link>
            <h2 className="text-4xl font-bold tracking-tight text-foreground">Create your account</h2>
            <p className="text-sm text-muted-foreground">Start optimizing your resume today</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-8 shadow-sm">
            <SignupForm />
          </div>

          <CompaniesCarousel />
        </div>
      </div>
    </div>
  )
}
