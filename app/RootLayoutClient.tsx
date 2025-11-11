"use client"

import type { ReactNode } from "react"
import { useEffect } from "react"

// <CHANGE> client component to scroll to top on mount
function ScrollToTop() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return null
}

export default function RootLayoutClient({
  children,
}: {
  children: ReactNode
}) {
  return (
    <>
      <ScrollToTop />
      {children}
    </>
  )
}
