import { FileSearch, Target, Zap, Shield, Wand2, BarChart } from "lucide-react"

const features = [
  {
    icon: FileSearch,
    title: "Deep ATS Analysis",
    description:
      "Our AI analyzes your resume against real ATS algorithms used by Fortune 500 companies to identify optimization opportunities.",
  },
  {
    icon: Target,
    title: "Keyword Optimization",
    description:
      "Get industry-specific keyword recommendations that align with job descriptions and increase your match score.",
  },
  {
    icon: Zap,
    title: "Instant Results",
    description:
      "Upload your resume and receive a detailed analysis with actionable improvements in seconds, not hours.",
  },
  {
    icon: Shield,
    title: "Privacy First",
    description: "Your resume data is encrypted and secure. We never share your information with third parties.",
  },
  {
    icon: Wand2,
    title: "AI Auto-Fix",
    description:
      "Let AI automatically rewrite and optimize your resume with one click, addressing all identified issues.",
  },
  {
    icon: BarChart,
    title: "Track Progress",
    description: "Monitor your improvements over time and see how changes impact your ATS compatibility score.",
  },
]

export function Features() {
  return (
    <section className="py-24 sm:py-32 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything you need to beat the ATS
          </h2>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">
            Powerful features designed to help you stand out from the competition
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-border bg-card p-8 transition-all hover:shadow-lg hover:border-primary/50"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                <feature.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-card-foreground">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

println("testing how commits work with vercel.")