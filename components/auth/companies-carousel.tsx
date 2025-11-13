"use client"

import { useEffect, useRef } from "react"

export function CompaniesCarousel() {
  const carouselRef = useRef<HTMLDivElement>(null)

  const companies = [
    {
      name: "Microsoft",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Microsoft_logo_%282012%29.svg/800px-Microsoft_logo_%282012%29.svg.png",
    },
    {
      name: "Google",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/800px-Google_2015_logo.svg.png",
    },
    {
      name: "Amazon",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/800px-Amazon_logo.svg.png",
    },
    {
      name: "Apple",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/800px-Apple_logo_black.svg.png",
    },
    {
      name: "Meta",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Meta-Logo.png/800px-Meta-Logo.png",
    },
    {
      name: "Netflix",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Netflix_2015_logo.svg/800px-Netflix_2015_logo.svg.png",
    },
    {
      name: "Tesla",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Tesla_logo.png/800px-Tesla_logo.png",
    },
    {
      name: "Nvidia",
      src: "https://upload.wikimedia.org/wikipedia/en/thumb/0/0c/Nvidia_logo.svg/800px-Nvidia_logo.svg.png",
    },
    {
      name: "Intel",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Intel_logo.svg/800px-Intel_logo.svg.png",
    },
    {
      name: "IBM",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/IBM_logo.svg/800px-IBM_logo.svg.png",
    },
    {
      name: "Salesforce",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Salesforce.com_logo.svg/800px-Salesforce.com_logo.svg.png",
    },
    {
      name: "Oracle",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Oracle_logo.svg/800px-Oracle_logo.svg.png",
    },
    {
      name: "Adobe",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Adobe_Systems_logo_and_wordmark.svg/800px-Adobe_Systems_logo_and_wordmark.svg.png",
    },
    {
      name: "Spotify",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Spotify_logo_without_text.svg/800px-Spotify_logo_without_text.svg.png",
    },
    {
      name: "Uber",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Uber_logo_2018.svg/800px-Uber_logo_2018.svg.png",
    },
    {
      name: "Airbnb",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Airbnb_Logo_B%C3%A9lo.svg/800px-Airbnb_Logo_B%C3%A9lo.svg.png",
    },
    {
      name: "LinkedIn",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/LinkedIn_Logo.svg/800px-LinkedIn_Logo.svg.png",
    },
    {
      name: "GitHub",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Octicons-mark-github.svg/800px-Octicons-mark-github.svg.png",
    },
    {
      name: "Stripe",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Stripe_Logo%2C_revised_2016.svg/800px-Stripe_Logo%2C_revised_2016.svg.png",
    },
    {
      name: "Shopify",
      src: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Shopify_logo_2018.svg/800px-Shopify_logo_2018.svg.png",
    },
  ]

  const duplicatedCompanies = [...companies, ...companies]

  useEffect(() => {
    const carousel = carouselRef.current
    if (!carousel) return

    let animationFrameId: number
    let position = 0
    const speed = 0.5 // pixels per frame
    const itemWidth = 224 // 160px width + 64px gap (w-40 + gap-16)
    const totalWidth = companies.length * itemWidth

    const animate = () => {
      position -= speed

      // Seamlessly reset position when first set is fully scrolled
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
        <div ref={carouselRef} className="flex gap-16 transition-none">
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
