import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Privacy Policy - How We Protect Your Data",
  description: "Learn how Resumax collects, uses, and protects your personal information. Our privacy policy explains our data practices and your privacy rights.",
  openGraph: {
    title: "Resumax Privacy Policy",
    description: "Learn how we protect your personal information and resume data.",
    url: "https://resumax.xyz/privacy",
  },
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="mb-8 inline-block text-primary hover:text-accent transition-colors">
          ← Back to home
        </Link>

        <div className="space-y-8 animate-fadeInUp">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Privacy Policy</h1>
            <p className="text-muted-foreground">Last updated: January 2025</p>
          </div>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">1. Introduction</h2>
            <p className="text-muted-foreground leading-relaxed">
              Resumax ("we," "us," or "our") operates the Resumax website and application. This page informs you of our
              policies regarding the collection, use, and disclosure of personal data when you use our Service and the
              choices you have associated with that data.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">2. Information Collection and Use</h2>
            <p className="text-muted-foreground leading-relaxed">
              We collect several different types of information for various purposes to provide and improve our Service
              to you.
            </p>
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-foreground">Types of Data Collected:</h3>
                <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
                  <li>Personal identification information (name, email address, phone number, etc.)</li>
                  <li>Resume and career-related documents you upload</li>
                  <li>Usage data and analytics information</li>
                  <li>Device information and browser data</li>
                  <li>Cookies and tracking technology data</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">3. Use of Data</h2>
            <p className="text-muted-foreground leading-relaxed">
              Resumax uses the collected data for various purposes:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li>To provide and maintain our Service</li>
              <li>To notify you about changes to our Service</li>
              <li>To allow you to participate in interactive features</li>
              <li>To provide customer care and support</li>
              <li>To gather analysis or valuable information to improve our Service</li>
              <li>To monitor the usage of our Service</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">4. Security of Data</h2>
            <p className="text-muted-foreground leading-relaxed">
              The security of your data is important to us but remember that no method of transmission over the Internet
              or method of electronic storage is 100% secure. While we strive to use commercially acceptable means to
              protect your Personal Data, we cannot guarantee its absolute security.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">5. Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have any questions about this Privacy Policy, please contact us at{" "}
              <a href="mailto:legal@resumax.com" className="text-primary hover:underline">
                legal@resumax.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
