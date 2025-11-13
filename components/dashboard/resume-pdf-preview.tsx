"use client"

export function ResumePDFPreview({
  personalInfo,
  sections,
  resumeTitle,
}: {
  personalInfo: any
  sections: any[]
  resumeTitle: string
}) {
  return (
    <div className="p-8 bg-white text-black min-h-full">
      {/* Personal Info */}
      <div className="text-center border-b-2 border-black pb-4 mb-6">
        <h1 className="text-3xl font-bold mb-2">{personalInfo.fullName || "Your Name"}</h1>
        <div className="text-sm space-x-3">
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.email && <span>• {personalInfo.email}</span>}
          {personalInfo.location && <span>• {personalInfo.location}</span>}
          {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
        </div>
      </div>

      {/* Sections */}
      {sections.map((section) => (
        <div key={section.id} className="mb-6">
          <h2 className="text-xl font-bold border-b border-black pb-1 mb-3">{section.title}</h2>

          {section.type === "experience" && (
            <div>
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="font-semibold">{section.content.title || "Job Title"}</h3>
                <span className="text-sm">
                  {section.content.startDate} - {section.content.endDate}
                </span>
              </div>
              <p className="italic text-sm mb-2">{section.content.company}</p>
              {section.content.description && (
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {section.content.description.split("\n").map((line: string, i: number) => {
                    const cleaned = line.trim().replace(/^[-•]\s*/, "")
                    return cleaned ? <li key={i}>{cleaned}</li> : null
                  })}
                </ul>
              )}
            </div>
          )}

          {section.type === "education" && (
            <div>
              <div className="flex justify-between items-baseline">
                <div>
                  <h3 className="font-semibold">
                    {section.content.degree}: {section.content.major}
                  </h3>
                  <p className="text-sm">{section.content.school}</p>
                </div>
                <span className="text-sm">{section.content.year}</span>
              </div>
            </div>
          )}

          {section.type === "skills" && (
            <div className="text-sm">
              {section.content.skills
                ?.split(",")
                .map((s: string) => s.trim())
                .join(" • ")}
            </div>
          )}

          {section.type === "projects" && (
            <div>
              <h3 className="font-semibold mb-1">{section.content.name}</h3>
              <p className="text-sm">{section.content.description}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
