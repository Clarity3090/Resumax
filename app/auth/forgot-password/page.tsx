import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"
import { BackButton } from "@/components/auth/back-button"

export const metadata = {
  title: "Forgot Password - Resumax",
  description: "Reset your Resumax account password",
}

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <BackButton />

        <div className="bg-card border border-border rounded-2xl shadow-xl p-8 mt-4 animate-fadeInUp">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent mb-2">
              Reset Password
            </h1>
            <p className="text-muted-foreground">Enter your email address and we'll send you a reset link</p>
          </div>

          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  )
}
