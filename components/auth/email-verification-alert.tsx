"use client"

import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function EmailVerificationAlert() {
  return (
    <Alert className="border-accent/30 bg-accent/5 animate-slideInFromTop">
      <AlertCircle className="h-4 w-4 text-accent" />
      <AlertTitle>Check your email</AlertTitle>
      <AlertDescription className="mt-2 text-sm">
        We've sent a confirmation link to your email address. Please click the link to verify your email and activate
        your account.
      </AlertDescription>
    </Alert>
  )
}
