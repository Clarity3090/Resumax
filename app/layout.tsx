import type { ReactNode } from "react"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import RootLayoutClient from "./RootLayoutClient"

const geistSans = Geist({ subsets: ["latin"] })
const geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata = {
  title: "Resumax",
  description:
    "AI-powered resume optimization that helps you pass ATS systems and land more interviews at top companies.",
  keywords: ["resume optimization", "ATS", "resume analyzer", "job search", "career", "AI resume"],
  authors: [{ name: "Resumax" }],
  creator: "Resumax",
  publisher: "Resumax",
  metadataBase: new URL("https://resumax.vercel.app"),
  openGraph: {
    title: "Resumax",
    description: "AI-powered resume optimization that helps you pass ATS systems and land more interviews.",
    type: "website",
    locale: "en_US",
    siteName: "Resumax",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resumax",
    description: "AI-powered resume optimization that helps you pass ATS systems and land more interviews.",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-light-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={geistSans.className}>
        <RootLayoutClient>{children}</RootLayoutClient>
      </body>
    </html>
  )
}
