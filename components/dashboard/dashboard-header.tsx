import Link from "next/link"
import { UserNav } from "@/components/auth/user-nav"

interface DashboardHeaderProps {
  user: {
    email: string
    full_name?: string
  }
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto max-w-7xl px-6 py-5">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent"
          >
            Resumax
          </Link>

          <nav className="flex items-center gap-8">
            <Link
              href="/dashboard"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/history"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              History
            </Link>
            <Link
              href="/dashboard/settings"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              Settings
            </Link>
            <UserNav user={user} />
          </nav>
        </div>
      </div>
    </header>
  )
}
