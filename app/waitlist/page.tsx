import { WaitlistSection } from "@/components/waitlist-section"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Join the Waitlist | Resumax - Launching January 22nd",
  description:
    "Be among the first to experience AI-powered resume optimization. Join the waitlist for early access and exclusive launch benefits.",
  openGraph: {
    title: "Join the Waitlist | Resumax - Launching January 22nd",
    description:
      "Be among the first to experience AI-powered resume optimization. Join the waitlist for early access and exclusive launch benefits.",
    url: "https://resumax.xyz/waitlist",
    siteName: "Resumax",
    images: [
      {
        url: "https://resumax.xyz/logo.png",
        width: 1200,
        height: 630,
        alt: "Resumax - AI-Powered Resume Optimization",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Join the Waitlist | Resumax - Launching January 22nd",
    description:
      "Be among the first to experience AI-powered resume optimization. Join the waitlist for early access and exclusive launch benefits.",
    images: ["https://resumax.xyz/logo.png"],
  },
}

export default function WaitlistPage() {
  return <WaitlistSection />
}
