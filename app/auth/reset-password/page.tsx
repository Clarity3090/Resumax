import { ResetPasswordForm } from "@/components/auth/reset-password-form"

export const metadata = {
  title: "Reset Password - Resumax",
  description: "Create a new password for your Resumax account",
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-2xl shadow-xl p-8 animate-fadeInUp">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent mb-2">
              Create New Password
            </h1>
            <p className="text-muted-foreground">Enter your new password below</p>
          </div>

          <ResetPasswordForm />
        </div>
      </div>
    </div>
  )
}
