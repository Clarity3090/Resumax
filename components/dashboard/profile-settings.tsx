"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { updateProfile } from "@/app/actions/profile"

interface ProfileSettingsProps {
  userId: string
  profile: {
    email: string
    full_name: string
  }
}

export function ProfileSettings({ userId, profile }: ProfileSettingsProps) {
  const router = useRouter()
  const [fullName, setFullName] = useState(profile.full_name)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    const result = await updateProfile(userId, { full_name: fullName })

    if (result.success) {
      setMessage("Profile updated successfully")
      router.refresh()
    } else {
      setMessage(result.error || "Failed to update profile")
    }

    setLoading(false)

    setTimeout(() => setMessage(""), 3000)
  }

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <h2 className="text-xl font-semibold text-card-foreground">Profile Information</h2>
      <p className="mt-1 text-sm text-muted-foreground">Update your account details</p>

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={profile.email} disabled className="bg-muted" />
          <p className="text-xs text-muted-foreground">Email cannot be changed</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={loading}
          />
        </div>

        {message && (
          <div
            className={`rounded-lg border p-3 text-sm ${
              message.includes("success")
                ? "border-accent/50 bg-accent/10 text-accent"
                : "border-destructive/50 bg-destructive/10 text-destructive"
            }`}
          >
            {message}
          </div>
        )}

        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </form>
    </div>
  )
}
