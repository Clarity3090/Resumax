"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Briefcase, Clock, Search, Sparkles } from "lucide-react"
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

  const handleSubmit = () => {
    if (jobTitle.trim()) {
      onSubmit(jobTitle, yearsExperience[0])
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            Tell Us About Your Target Role
          </DialogTitle>
          <DialogDescription>Get personalized analysis based on your job and experience level</DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto space-y-6">
          <div className="space-y-3">
            <Label htmlFor="job-title" className="flex items-center gap-2 text-base font-semibold">
              <Briefcase className="h-4 w-4 text-primary" />
              Target Job Title
            </Label>
            <Input
              id="job-title"
              placeholder="Type or select from presets below..."
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="h-11 text-base"
              autoFocus
            />
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-semibold text-muted-foreground">
              Popular Roles ({filteredPresets.length})
            </Label>

            {/* Search and Category Filter */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>

              <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-2 pb-2">
                  <Badge
                    variant={selectedCategory === "All" ? "default" : "outline"}
                    className="cursor-pointer shrink-0"
                    onClick={() => setSelectedCategory("All")}
                  >
                    All
                  </Badge>
                  {JOB_CATEGORIES.map((category) => (
                    <Badge
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      className="cursor-pointer shrink-0"
                      onClick={() => setSelectedCategory(category)}
                    >
                      {category}
                    </Badge>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <ScrollArea className="h-[200px] rounded-md border">
              <div className="p-2">
                {filteredPresets.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No jobs found. Try a different search or category.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {filteredPresets.map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => handlePresetClick(preset)}
                        className="text-left px-3 py-2 rounded-md hover:bg-accent transition-colors border border-transparent hover:border-border"
                      >
                        <div className="font-medium text-sm truncate">{preset.title}</div>
                        <div className="text-xs text-muted-foreground truncate">{preset.category}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Years of Experience Slider */}
          <div className="space-y-4">
            <Label className="flex items-center gap-2 text-base font-semibold">
              <Clock className="h-4 w-4 text-primary" />
              Years of Experience
            </Label>
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-3xl font-bold text-primary">{yearsExperience[0]}</span>
                <span className="text-sm font-medium text-muted-foreground">
                  {yearsExperience[0] === 0
                    ? "Entry Level"
                    : yearsExperience[0] <= 2
                      ? "Junior"
                      : yearsExperience[0] <= 5
                        ? "Mid-Level"
                        : yearsExperience[0] <= 10
                          ? "Senior"
                          : "Expert"}
                </span>
              </div>
              <Slider value={yearsExperience} onValueChange={setYearsExperience} max={20} step={1} className="w-full" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0 years</span>
                <span>20+ years</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!jobTitle.trim()} className="flex-1">
            Analyze Resume
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
