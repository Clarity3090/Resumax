"use client"

import { useEffect, useRef } from "react"

export function CompaniesCarousel() {
  const carouselRef = useRef<HTMLDivElement>(null)

  const companies = [
    {
      name: "Meta",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Meta-Logo.png/800px-Meta-Logo.png",
    },
    {
      name: "Microsoft",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Microsoft_logo_%282012%29.svg/800px-Microsoft_logo_%282012%29.svg.png",
    },
    {
      name: "Google",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/800px-Google_2015_logo.svg.png",
    },
  ]

  const duplicatedCompanies = [...companies, ...companies, ...companies, ...companies, ...companies, ...companies]

  useEffect(() => {
    const carousel = carouselRef.current
    if (!carousel) return

    let animationFrameId: number
    let position = 0
    const speed = 0.5
    const itemWidth = 240 // 160px width + 80px gap
    const totalWidth = companies.length * itemWidth

    const animate = () => {
      position -= speed

      if (Math.abs(position) >= totalWidth) {
        position = 0
      }

      if (carousel) {
        carousel.style.transform = `translateX(${position}px)`
      }

      animationFrameId = requestAnimationFrame(animate)
    }

    animationFrameId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationFrameId)
    }
  }, [companies.length])

  return (
    <div className="w-full py-12 overflow-hidden bg-transparent">
      <div className="text-center text-sm text-muted-foreground mb-8 px-4">
        Resumes so good they land interviews at leading companies
      </div>
      <div className="relative flex overflow-hidden py-8">
        <div ref={carouselRef} className="flex gap-20 transition-none">
          {duplicatedCompanies.map((company, idx) => (
            <div key={idx} className="flex-shrink-0 flex items-center justify-center w-40 h-20">
              <img
                src={company.src || "/placeholder.svg"}
                alt={company.name}
                className="h-12 max-w-full object-contain opacity-60 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
                onError={(e) => {
                  e.currentTarget.style.display = "none"
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
