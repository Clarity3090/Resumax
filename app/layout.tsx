import type { ReactNode } from "react"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import RootLayoutClient from "./RootLayoutClient"

const geistSans = Geist({ subsets: ["latin"] })
const geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata = {
  title: "Resumax - AI-Powered Resume Optimization | ATS-Friendly Resume Analyzer",
  description:
    "Optimize your resume with AI-powered ATS analysis. Get job-specific feedback, keyword optimization, and professional templates. Pass ATS systems and land more interviews at top companies like Meta, Microsoft, and Google.",
  keywords: [
    "resume optimization",
    "ATS resume checker",
    "resume analyzer",
    "AI resume builder",
    "job application optimizer",
    "career tools",
    "resume keywords",
    "applicant tracking system",
    "resume templates",
    "professional resume",
    "job search tools",
    "resume scoring",
    "resume feedback",
    "interview preparation",
  ],
  authors: [{ name: "Resumax", url: "https://resumax.xyz" }],
  creator: "Resumax",
  publisher: "Resumax",
  metadataBase: new URL("https://resumax.xyz"),
  alternates: {
    canonical: "https://resumax.xyz",
  },
  openGraph: {
    title: "Resumax - AI-Powered Resume Optimization",
    description:
      "Pass ATS systems and land more interviews with AI-powered resume analysis. Get instant feedback and job-specific optimization.",
    url: "https://resumax.xyz",
    siteName: "Resumax",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/icon.svg",
        width: 1200,
        height: 630,
        alt: "Resumax - AI Resume Optimizer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resumax - AI-Powered Resume Optimization",
    description: "Pass ATS systems and land more interviews with AI-powered resume analysis.",
    images: ["/icon.svg"],
    creator: "@resumax",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-light-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/icon.svg"],
  },
  manifest: "/manifest.json",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />
        <meta name="theme-color" content="#2563eb" />
      </head>
      <body className={geistSans.className}>
        <RootLayoutClient>{children}</RootLayoutClient>
      </body>
    </html>
  )
}
