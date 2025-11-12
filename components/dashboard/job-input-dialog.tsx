"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Briefcase, Search, Sparkles } from "lucide-react"
import { JOB_PRESETS, type JobPreset } from "@/lib/job-presets"

interface JobInputDialogProps {
  open: boolean
  onSubmit: (jobTitle: string, yearsExperience: number) => void
  onCancel: () => void
}

export function JobInputDialog({ open, onSubmit, onCancel }: JobInputDialogProps) {
  const [jobTitle, setJobTitle] = useState("")
  const [yearsExperience, setYearsExperience] = useState([0])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [step, setStep] = useState<"job" | "experience">("job")

  const filteredPresets = useMemo(() => {
    if (!jobTitle.trim()) return []

    return JOB_PRESETS.filter(
      (preset) =>
        preset.title.toLowerCase().includes(jobTitle.toLowerCase()) ||
        preset.keywords.some((keyword) => keyword.toLowerCase().includes(jobTitle.toLowerCase())),
    ).slice(0, 8) // Show max 8 suggestions
  }, [jobTitle])

  const handleInputChange = (value: string) => {
    setJobTitle(value)
    setShowSuggestions(value.length > 0)
  }

  const handlePresetClick = (preset: JobPreset) => {
    setJobTitle(preset.title)
    setShowSuggestions(false)
  }

  const handleContinue = () => {
    if (jobTitle.trim()) {
      setShowSuggestions(false)
      setStep("experience")
    }
  }

  const handleBack = () => {
    setStep("job")
  }

  const handleSubmit = () => {
    if (jobTitle.trim()) {
      onSubmit(jobTitle, yearsExperience[0])
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            {step === "job" ? "What job are you targeting?" : "How many years of experience?"}
          </DialogTitle>
          <DialogDescription>
            {step === "job"
              ? "Enter your target job title for personalized analysis"
              : "Tell us your experience level for accurate scoring"}
          </DialogDescription>
        </DialogHeader>

        {step === "job" ? (
          <div className="space-y-4">
            <div className="space-y-2 relative">
              <Label htmlFor="job-title" className="flex items-center gap-2 text-base font-semibold">
                <Briefcase className="h-4 w-4 text-primary" />
                Job Title
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  id="job-title"
                  placeholder="Type to search... (e.g., Software Engineer)"
                  value={jobTitle}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onFocus={() => setShowSuggestions(jobTitle.length > 0)}
                  className="h-14 text-base pl-11 pr-4"
                  autoFocus
                />
              </div>

              {showSuggestions && filteredPresets.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-popover border rounded-lg shadow-lg overflow-hidden">
                  <div className="max-h-[300px] overflow-y-auto">
                    {filteredPresets.map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => handlePresetClick(preset)}
                        className="w-full text-left px-4 py-3 hover:bg-accent transition-colors border-b border-border last:border-0"
                      >
                        <div className="font-medium">{preset.title}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{preset.category}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showSuggestions && filteredPresets.length === 0 && jobTitle.trim() && (
                <div className="absolute z-50 w-full mt-1 bg-popover border rounded-lg shadow-lg p-4 text-center text-sm text-muted-foreground">
                  No matching jobs found. You can still use "{jobTitle}"
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
                Cancel
              </Button>
              <Button onClick={handleContinue} disabled={!jobTitle.trim()} className="flex-1">
                Continue
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="text-7xl font-bold text-primary mb-2">{yearsExperience[0]}</div>
                  <div className="text-lg font-medium text-muted-foreground">
                    {yearsExperience[0] === 0
                      ? "Entry Level / Student"
                      : yearsExperience[0] <= 2
                        ? "Junior Level"
                        : yearsExperience[0] <= 5
                          ? "Mid-Level"
                          : yearsExperience[0] <= 10
                            ? "Senior Level"
                            : "Expert / Leadership"}
                  </div>
                </div>
              </div>

              <div className="px-6">
                <Slider
                  value={yearsExperience}
                  onValueChange={setYearsExperience}
                  max={20}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>0 years</span>
                  <span>10 years</span>
                  <span>20+ years</span>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-primary/5 border border-primary/20 p-4">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Selected Job:</strong> {jobTitle}
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={handleBack} className="flex-1 bg-transparent">
                Back
              </Button>
              <Button onClick={handleSubmit} className="flex-1">
                Analyze Resume
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
