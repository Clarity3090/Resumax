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
  const hasContactInfo =
    personalInfo.phone || personalInfo.email || personalInfo.location || personalInfo.linkedin || personalInfo.website || personalInfo.github

  return (
    <div className="p-8 bg-white text-black min-h-full font-serif text-[13px] leading-snug shadow-sm">
      {/* Header */}
      <div className="text-center pb-4 mb-4 border-b-2 border-black">
        <h1 className="text-[26px] font-bold tracking-tight mb-1">
          {personalInfo.fullName || resumeTitle || "Your Name"}
        </h1>
        {hasContactInfo && (
          <div className="text-[11px] text-gray-700 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
            {personalInfo.phone && <span>{personalInfo.phone}</span>}
            {personalInfo.email && (
              <>
                <span className="text-gray-400">|</span>
                <span>{personalInfo.email}</span>
              </>
            )}
            {personalInfo.location && (
              <>
                <span className="text-gray-400">|</span>
                <span>{personalInfo.location}</span>
              </>
            )}
            {personalInfo.linkedin && (
              <>
                <span className="text-gray-400">|</span>
                <span>{personalInfo.linkedin}</span>
              </>
            )}
            {personalInfo.website && (
              <>
                <span className="text-gray-400">|</span>
                <span>{personalInfo.website}</span>
              </>
            )}
            {personalInfo.github && (
              <>
                <span className="text-gray-400">|</span>
                <span>{personalInfo.github}</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Sections */}
      {sections.map((section) => (
        <div key={section.id} className="mb-4">
          <h2 className="text-[13px] font-bold uppercase tracking-widest border-b border-black pb-0.5 mb-2">
            {section.title}
          </h2>

          {/* Professional Summary */}
          {section.type === "summary" && section.content?.text && (
            <p className="text-[12px] leading-relaxed text-gray-800">{section.content.text}</p>
          )}

          {/* Work Experience */}
          {section.type === "experience" && section.items && section.items.length > 0 && (
            <div className="space-y-3">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[13px]">{item.title || "Job Title"}</span>
                    <span className="text-[11px] text-gray-600">
                      {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="italic text-[12px] text-gray-700">{item.company}</span>
                    {item.location && <span className="text-[11px] text-gray-600">{item.location}</span>}
                  </div>
                  {item.description && (
                    <ul className="mt-1 space-y-0.5">
                      {item.description
                        .split("\n")
                        .map((line: string) => line.trim().replace(/^[-•]\s*/, ""))
                        .filter(Boolean)
                        .map((cleaned: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5 text-[12px]">
                            <span className="mt-0.5 shrink-0">•</span>
                            <span>{cleaned}</span>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {section.type === "education" && section.items && section.items.length > 0 && (
            <div className="space-y-2">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[13px]">
                      {[item.degree, item.major].filter(Boolean).join(", ")}
                    </span>
                    <span className="text-[11px] text-gray-600">{item.year}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="italic text-[12px] text-gray-700">{item.school}</span>
                    {(item.gpa || item.honors) && (
                      <span className="text-[11px] text-gray-600">
                        {[item.gpa && `GPA: ${item.gpa}`, item.honors].filter(Boolean).join(" | ")}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Skills */}
          {section.type === "skills" && section.content?.skills && (
            <p className="text-[12px] text-gray-800 leading-relaxed">
              {section.content.skills
                .split(",")
                .map((s: string) => s.trim())
                .filter(Boolean)
                .join(" • ")}
            </p>
          )}

          {/* Projects */}
          {section.type === "projects" && section.items && section.items.length > 0 && (
            <div className="space-y-2">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[13px]">{item.name}</span>
                    {item.url && <span className="text-[11px] text-gray-500">{item.url}</span>}
                  </div>
                  {item.technologies && (
                    <p className="text-[11px] text-gray-600 italic">{item.technologies}</p>
                  )}
                  {item.description && (
                    <ul className="mt-1 space-y-0.5">
                      {item.description
                        .split("\n")
                        .map((line: string) => line.trim().replace(/^[-•]\s*/, ""))
                        .filter(Boolean)
                        .map((cleaned: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5 text-[12px]">
                            <span className="mt-0.5 shrink-0">•</span>
                            <span>{cleaned}</span>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Certifications */}
          {section.type === "certifications" && section.items && section.items.length > 0 && (
            <div className="space-y-1.5">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[13px]">{item.name}</span>
                    <span className="text-[11px] text-gray-600">{item.date}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-[12px] text-gray-700">{item.issuer}</span>
                    {item.expiration && (
                      <span className="text-[11px] text-gray-500">Exp: {item.expiration}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Languages */}
          {section.type === "languages" && section.content?.languages && (
            <div className="space-y-0.5">
              {section.content.languages
                .split("\n")
                .map((line: string) => line.trim())
                .filter(Boolean)
                .map((line: string, i: number) => (
                  <div key={i} className="text-[12px] text-gray-800">
                    {line}
                  </div>
                ))}
            </div>
          )}

          {/* Volunteer */}
          {section.type === "volunteer" && section.items && section.items.length > 0 && (
            <div className="space-y-3">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[13px]">{item.role}</span>
                    <span className="text-[11px] text-gray-600">
                      {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
                    </span>
                  </div>
                  <span className="italic text-[12px] text-gray-700">{item.organization}</span>
                  {item.description && (
                    <ul className="mt-1 space-y-0.5">
                      {item.description
                        .split("\n")
                        .map((line: string) => line.trim().replace(/^[-•]\s*/, ""))
                        .filter(Boolean)
                        .map((cleaned: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5 text-[12px]">
                            <span className="mt-0.5 shrink-0">•</span>
                            <span>{cleaned}</span>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Awards */}
          {section.type === "awards" && section.items && section.items.length > 0 && (
            <div className="space-y-2">
              {section.items.map((item: any, idx: number) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[13px]">{item.name}</span>
                    <span className="text-[11px] text-gray-600">{item.date}</span>
                  </div>
                  {item.issuer && <span className="text-[12px] italic text-gray-700">{item.issuer}</span>}
                  {item.description && <p className="text-[12px] mt-0.5">{item.description}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {sections.length === 0 && (
        <div className="text-center text-gray-300 py-16">
          <p className="text-[14px]">Your resume preview will appear here</p>
          <p className="text-[12px] mt-1">Add sections from the editor on the left</p>
        </div>
      )}
    </div>
  )
}
