"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Copy, ChevronRight } from "lucide-react"
import type { ResumeTemplate } from "@/lib/resume-templates"
import { useToast } from "@/hooks/use-toast"

interface TemplateViewerProps {
  jobTitle: string
  userTier: "free" | "pro" | "premium"
  templates: ResumeTemplate[]
}

export function TemplateViewer({ jobTitle, userTier, templates }: TemplateViewerProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<ResumeTemplate | null>(null)
  const { toast } = useToast()

  if (templates.length === 0) return null

  const handleCopyTemplate = (template: ResumeTemplate) => {
    const templateText = template.sections
      .map((section) => {
        return `${section.title.toUpperCase()}\n${"=".repeat(50)}\n\n${section.content}\n\n`
      })
      .join("\n")

    navigator.clipboard.writeText(templateText)
    toast({
      title: "Template Copied",
      description: "Template content has been copied to your clipboard",
    })
  }

  const handleDownloadTemplate = (template: ResumeTemplate) => {
    const templateText = `${template.name.toUpperCase()}\n${template.description}\n\n${"=".repeat(80)}\n\n${template.sections
      .map((section) => {
        return `${section.title.toUpperCase()}\n${"-".repeat(50)}\n\n${section.content}\n\nTips:\n${section.tips.map((tip) => `• ${tip}`).join("\n")}\n\n`
      })
      .join("\n")}`

    const blob = new Blob([templateText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${template.id}-template.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Template Downloaded",
      description: `${template.name} has been downloaded`,
    })
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-purple-500/30 bg-purple-500/5 p-6 shadow-sm">
        <div className="flex items-start gap-3 mb-4">
          <FileText className="h-6 w-6 text-purple-600 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-semibold text-card-foreground">Resume Templates for {jobTitle}</h3>
              <Badge variant="default" className="bg-purple-600 shrink-0">
                PREMIUM
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Professional templates optimized for your target role. Click to view details.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => setSelectedTemplate(template)}
              className="text-left rounded-lg border border-border bg-card p-4 hover:border-primary hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-2">
                <FileText className="h-5 w-5 text-purple-600 shrink-0" />
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </div>
              <h4 className="font-semibold text-sm mb-1 line-clamp-1">{template.name}</h4>
              <p className="text-xs text-muted-foreground line-clamp-2">{template.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Template Detail Dialog */}
      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0">
          {selectedTemplate && (
            <>
              <DialogHeader className="p-6 pb-4 border-b shrink-0">
                <DialogTitle className="text-2xl font-bold">{selectedTemplate.name}</DialogTitle>
                <DialogDescription className="text-base">{selectedTemplate.description}</DialogDescription>
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <Badge variant="outline" className="text-xs">
                    Best for: {selectedTemplate.bestFor.join(", ")}
                  </Badge>
                  <Badge variant="default" className="bg-purple-600 text-xs">
                    {selectedTemplate.tier.toUpperCase()}
                  </Badge>
                </div>
              </DialogHeader>

              <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full px-6">
                  <div className="space-y-6 py-6">
                    {selectedTemplate.sections.map((section, index) => (
                      <div key={index} className="space-y-3">
                        <h3 className="text-lg font-bold text-foreground border-b border-border pb-2">
                          {section.title}
                        </h3>

                        <div className="rounded-lg bg-secondary/50 p-4">
                          <pre className="text-sm font-mono whitespace-pre-wrap text-foreground break-words overflow-wrap-anywhere">
                            {section.content}
                          </pre>
                        </div>

                        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                          <h4 className="text-sm font-semibold mb-2 text-foreground">Tips:</h4>
                          <ul className="space-y-1.5">
                            {section.tips.map((tip, tipIndex) => (
                              <li key={tipIndex} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="text-primary mt-1 shrink-0">•</span>
                                <span className="break-words overflow-wrap-anywhere">{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <div className="flex gap-3 p-6 border-t shrink-0">
                <Button variant="outline" onClick={() => handleCopyTemplate(selectedTemplate)} className="flex-1">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Template
                </Button>
                <Button onClick={() => handleDownloadTemplate(selectedTemplate)} className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
