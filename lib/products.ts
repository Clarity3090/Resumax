export interface Product {
  id: string
  name: string
  description: string
  priceInCents: number
  features: string[]
  credits: number
  popular?: boolean
}

export const PRODUCTS: Product[] = [
  {
    id: "free",
    name: "Free",
    description: "Get started with basic resume analysis",
    priceInCents: 0,
    credits: 3,
    features: [
      "3 Resume Credits",
      "Basic ATS Score",
      "Resume Creator Access", // Added resume creator to free
      "General Recommendations",
      "Email Support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Perfect for active job seekers",
    priceInCents: 999,
    credits: 20,
    popular: true,
    features: [
      "20 Resume Credits/month",
      "Resume Creator Access", // Added resume creator to pro
      "Detailed ATS Analysis",
      "Keyword Optimization",
      "Industry-Specific Tips",
      "Priority Support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    description: "For serious professionals",
    priceInCents: 1999,
    credits: -1, // unlimited
    features: [
      "Unlimited Resume Credits",
      "Advanced AI Analysis",
      "Resume Creator Access",
      "Cover Letter Review & Score", // Kept cover letter features
      "AI-Powered Cover Letter Fixes", // Kept cover letter features
      "Custom Resume Templates",
      "Dedicated Support",
    ],
  },
]
