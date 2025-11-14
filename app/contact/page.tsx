import type { Metadata } from "next"
import ContactClient from "./contact-client"

export const metadata: Metadata = {
  title: "Contact Us - Get Help with Resume Optimization",
  description: "Have questions about Resumax? Contact our support team for help with resume optimization, ATS analysis, or account issues. We're here to help you land your dream job.",
  openGraph: {
    title: "Contact Resumax Support",
    description: "Get help with resume optimization and ATS analysis. Our team is ready to assist you.",
    url: "https://resumax.xyz/contact",
  },
}

export default function ContactPage() {
  return <ContactClient />
}
