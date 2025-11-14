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

          {section.type === "experience" && section.items && section.items.length > 0 && (
            <div className="space-y-4">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-semibold">{item.title || "Job Title"}</h3>
                    <span className="text-sm">
                      {item.startDate} - {item.endDate}
                    </span>
                  </div>
                  <p className="italic text-sm mb-2">{item.company}</p>
                  {item.description && (
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {item.description.split("\n").map((line: string, i: number) => {
                        const cleaned = line.trim().replace(/^[-•]\s*/, "")
                        return cleaned ? <li key={i}>{cleaned}</li> : null
                      })}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {section.type === "education" && section.items && section.items.length > 0 && (
            <div className="space-y-3">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <div>
                      <h3 className="font-semibold">
                        {item.degree}: {item.major}
                      </h3>
                      <p className="text-sm">{item.school}</p>
                    </div>
                    <span className="text-sm">{item.year}</span>
                  </div>
                </div>
              ))}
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

          {section.type === "projects" && section.items && section.items.length > 0 && (
            <div className="space-y-3">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <h3 className="font-semibold mb-1">{item.name}</h3>
                  <p className="text-sm">{item.description}</p>
                  {item.technologies && <p className="text-xs text-gray-600 mt-1">Technologies: {item.technologies}</p>}
                </div>
              ))}
            </div>
          )}

          {section.type === "certifications" && section.items && section.items.length > 0 && (
            <div className="space-y-2">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-semibold">{item.name}</h3>
                    <span className="text-sm">{item.date}</span>
                  </div>
                  <p className="text-sm">{item.issuer}</p>
                  {item.expiration && <p className="text-xs text-gray-600">Expires: {item.expiration}</p>}
                </div>
              ))}
            </div>
          )}

          {section.type === "languages" && (
            <div className="text-sm space-y-1">
              {section.content.languages?.split("\n").map((line: string, i: number) => {
                const cleaned = line.trim()
                return cleaned ? <div key={i}>{cleaned}</div> : null
              })}
            </div>
          )}

          {section.type === "volunteer" && section.items && section.items.length > 0 && (
            <div className="space-y-4">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-semibold">{item.role}</h3>
                    <span className="text-sm">
                      {item.startDate} - {item.endDate}
                    </span>
                  </div>
                  <p className="italic text-sm mb-2">{item.organization}</p>
                  {item.description && (
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {item.description.split("\n").map((line: string, i: number) => {
                        const cleaned = line.trim().replace(/^[-•]\s*/, "")
                        return cleaned ? <li key={i}>{cleaned}</li> : null
                      })}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {section.type === "awards" && section.items && section.items.length > 0 && (
            <div className="space-y-3">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-semibold">{item.name}</h3>
                    <span className="text-sm">{item.date}</span>
                  </div>
                  {item.description && <p className="text-sm">{item.description}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
