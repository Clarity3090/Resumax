import type { ReactNode } from "react"
import { Geist, Geist_Mono } from 'next/font/google'
import "./globals.css"
import RootLayoutClient from "./RootLayoutClient"
import type { Metadata } from "next"
import { GoogleAnalytics } from '@next/third-parties/google'

const geistSans = Geist({ subsets: ["latin"], display: "swap" })
const geistMono = Geist_Mono({ subsets: ["latin"], display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL("https://resumax.xyz"),
  title: {
    default: "Resumax - AI-Powered Resume Optimization | Get Hired at Top Tech Companies",
    template: "%s | Resumax",
  },
  description:
    "Transform your resume with AI-powered ATS optimization. Get instant feedback, job-specific analysis, and professional templates. Used by job seekers landing roles at Meta, Microsoft, and Google. Free analysis available.",
  keywords: [
    "resume optimization",
    "ATS resume checker",
    "AI resume analyzer",
    "resume builder",
    "job application tools",
    "ATS optimization",
    "resume scanner",
    "career tools 2025",
    "resume keywords optimizer",
    "applicant tracking system bypass",
    "professional resume templates",
    "resume scoring tool",
    "job search optimizer",
    "interview preparation",
    "cover letter optimizer",
    "resume creator online",
    "free resume checker",
  ],
  authors: [{ name: "Resumax", url: "https://resumax.xyz" }],
  creator: "Resumax",
  publisher: "Resumax",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "https://resumax.xyz",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://resumax.xyz",
    siteName: "Resumax",
    title: "Resumax - AI-Powered Resume Optimization | Land Your Dream Job",
    description:
      "Pass ATS systems and land more interviews with AI-powered resume analysis. Get instant feedback, job-specific optimization, and professional templates. Join thousands getting hired at top companies.",
    images: [
      {
        url: "https://resumax.xyz/logo.png",
        width: 1200,
        height: 630,
        alt: "Resumax Logo - AI Resume Optimizer",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@resumax",
    creator: "@resumax",
    title: "Resumax - AI-Powered Resume Optimization",
    description:
      "Pass ATS systems and land more interviews with AI-powered resume analysis. Free instant feedback available.",
    images: ["https://resumax.xyz/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png", sizes: "512x512" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/logo.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/logo.png",
  },
  manifest: "/manifest.json",
  verification: {
    google: "your-google-site-verification-code",
  },
  category: "technology",
    generator: 'v0.app'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/logo.png" type="image/png" sizes="any" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <meta name="theme-color" content="#2563eb" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#1e40af" media="(prefers-color-scheme: dark)" />
        {/* Preconnect to external domains for faster loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {process.env.NEXT_PUBLIC_CLARITY_ID && (
          <script
            type="text/javascript"
            dangerouslySetInnerHTML={{
              __html: `
                (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                })(window, document, "clarity", "script", "${process.env.NEXT_PUBLIC_CLARITY_ID}");
              `,
            }}
          />
        )}
        {/* JSON-LD structured data for rich snippets */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Resumax",
              url: "https://resumax.xyz",
              logo: "https://resumax.xyz/logo.png",
              description:
                "AI-powered resume optimization tool that helps job seekers pass ATS systems and land interviews at top companies",
              applicationCategory: "BusinessApplication",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: "4.8",
                ratingCount: "2847",
              },
            }),
          }}
        />
      </head>
      <body className={geistSans.className}>
        <RootLayoutClient>{children}</RootLayoutClient>
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
      </body>
    </html>
  )
}
