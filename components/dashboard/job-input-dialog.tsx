"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Briefcase, Search, Sparkles } from "lucide-react"
import { JOB_CATEGORIES, JOB_PRESETS, type JobPreset } from "@/lib/job-presets"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

interface JobInputDialogProps {
  open: boolean
  onSubmit: (jobTitle: string, yearsExperience: number) => void
  onCancel: () => void
}

export function JobInputDialog({ open, onSubmit, onCancel }: JobInputDialogProps) {
  const [jobTitle, setJobTitle] = useState("")
  const [yearsExperience, setYearsExperience] = useState([0])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("All")
  const [step, setStep] = useState<"job" | "experience">("job")

  const filteredPresets = useMemo(() => {
    let filtered = JOB_PRESETS

    if (selectedCategory !== "All") {
      filtered = filtered.filter((preset) => preset.category === selectedCategory)
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (preset) =>
          preset.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          preset.keywords.some((keyword) => keyword.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    }

    return filtered
  }, [searchQuery, selectedCategory])

  const handlePresetClick = (preset: JobPreset) => {
    setJobTitle(preset.title)
    setSearchQuery("")
  }

  const handleContinue = () => {
    if (jobTitle.trim()) {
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
      <DialogContent className="sm:max-w-[700px] max-h-[90vh]">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            {step === "job" ? "What job are you targeting?" : "How many years of experience?"}
          </DialogTitle>
          <DialogDescription>
            {step === "job"
              ? "Select or type your target job title to get personalized analysis"
              : "Tell us your experience level for accurate scoring"}
          </DialogDescription>
        </DialogHeader>

        {step === "job" ? (
          <div className="space-y-4">
            {/* Job Title Input */}
            <div className="space-y-2">
              <Label htmlFor="job-title" className="flex items-center gap-2 text-base font-semibold">
                <Briefcase className="h-4 w-4 text-primary" />
                Job Title
              </Label>
              <Input
                id="job-title"
                placeholder="e.g., Software Engineer, Product Manager..."
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="h-12 text-base"
                autoFocus
              />
            </div>

            {/* Search Bar */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Or choose from popular roles</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Category Filter */}
            <ScrollArea className="w-full">
              <div className="flex gap-2 pb-2">
                <Badge
                  variant={selectedCategory === "All" ? "default" : "outline"}
                  className="cursor-pointer shrink-0 hover:bg-primary/80"
                  onClick={() => setSelectedCategory("All")}
                >
                  All
                </Badge>
                {JOB_CATEGORIES.map((category) => (
                  <Badge
                    key={category}
                    variant={selectedCategory === category ? "default" : "outline"}
                    className="cursor-pointer shrink-0 hover:bg-primary/80"
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </Badge>
                ))}
              </div>
            </ScrollArea>

            {/* Job Presets Grid */}
            <ScrollArea className="h-[300px] rounded-lg border bg-secondary/30">
              <div className="p-4">
                {filteredPresets.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground text-sm">
                    No jobs found. Try a different search or category.
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {filteredPresets.map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => handlePresetClick(preset)}
                        className={`text-left px-3 py-3 rounded-md transition-all border ${
                          jobTitle === preset.title
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card hover:bg-accent border-transparent hover:border-border"
                        }`}
                      >
                        <div className="font-medium text-sm leading-tight">{preset.title}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>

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
            {/* Years of Experience */}
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl font-bold text-primary mb-2">{yearsExperience[0]}</div>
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
