export interface ResumeTemplate {
  id: string
  name: string
  description: string
  bestFor: string[]
  sections: TemplateSection[]
  tier: "premium" | "pro"
}

export interface TemplateSection {
  title: string
  content: string
  tips: string[]
}

export const RESUME_TEMPLATES: ResumeTemplate[] = [
  {
    id: "software-engineering-modern",
    name: "Modern Software Engineering",
    description:
      "Clean, ATS-friendly template optimized for software engineering roles with emphasis on technical skills",
    bestFor: ["Software Engineer", "Full Stack Developer", "Backend Developer", "Frontend Developer"],
    tier: "premium",
    sections: [
      {
        title: "Professional Summary",
        content:
          "Results-driven [Job Title] with [X] years of experience building scalable applications and leading technical initiatives. Proven track record of [key achievement]. Expertise in [primary tech stack] with strong foundation in [secondary skills].",
        tips: [
          "Start with your level (Entry/Mid/Senior) and years of experience",
          "Include 1-2 quantifiable achievements",
          "List your primary tech stack",
          "Keep it to 3-4 concise sentences",
        ],
      },
      {
        title: "Technical Skills",
        content:
          "Languages: [e.g., JavaScript, Python, Java, Go]\nFrameworks: [e.g., React, Node.js, Django, Spring]\nDatabases: [e.g., PostgreSQL, MongoDB, Redis]\nTools & Platforms: [e.g., AWS, Docker, Kubernetes, Git]\nMethodologies: [e.g., Agile, CI/CD, TDD]",
        tips: [
          "Group skills by category for easy scanning",
          "List most relevant skills first",
          "Include both technical and soft skills",
          "Only include skills you can discuss in interviews",
        ],
      },
      {
        title: "Professional Experience",
        content:
          "[Job Title] | [Company Name] | [City, State] | [Start Date - End Date]\n• Led development of [project] that resulted in [quantifiable impact, e.g., 40% performance improvement]\n• Architected and implemented [technical solution] serving [X users/requests per day]\n• Collaborated with [team size] engineers to deliver [outcome] using [technologies]\n• Reduced [metric] by [percentage] through [specific action]\n• Mentored [number] junior developers on [topics]",
        tips: [
          "Start each bullet with strong action verbs (Led, Architected, Implemented, Optimized)",
          "Include quantifiable metrics whenever possible (%, $, time saved, users impacted)",
          "Focus on impact and outcomes, not just tasks",
          "Mention specific technologies and team size for context",
          "Use past tense for previous roles, present tense for current role",
        ],
      },
      {
        title: "Projects",
        content:
          "[Project Name] | [Tech Stack] | [Link if available]\n• Brief description of what the project does and its purpose\n• Highlight your specific contributions and technical decisions\n• Include metrics if applicable (users, performance, adoption)",
        tips: [
          "Include 2-3 impressive projects that showcase different skills",
          "Link to GitHub/deployed version if possible",
          "Explain the problem you solved, not just what you built",
          "Mention notable technologies or architectural patterns used",
        ],
      },
      {
        title: "Education",
        content:
          "[Degree] in [Major] | [University Name] | [Graduation Year]\n• GPA: [X.XX/4.0] (if 3.5 or higher)\n• Relevant Coursework: [List 4-6 most relevant courses]\n• Activities: [Relevant clubs, hackathons, research]",
        tips: [
          "Include GPA only if 3.5 or higher",
          "List relevant coursework for recent graduates",
          "Mention honors, awards, or notable achievements",
          "For experienced professionals, keep this section brief",
        ],
      },
    ],
  },
  {
    id: "product-management-executive",
    name: "Executive Product Management",
    description: "Strategic template for product managers emphasizing leadership, metrics, and business impact",
    bestFor: ["Product Manager", "Senior Product Manager", "Product Owner"],
    tier: "premium",
    sections: [
      {
        title: "Professional Summary",
        content:
          "Strategic Product Manager with [X] years driving product vision and execution for [type of products]. Successfully launched [number] products generating [$X] in revenue. Expert in [key competencies] with proven ability to align cross-functional teams and deliver customer-centric solutions.",
        tips: [
          "Emphasize strategic thinking and business impact",
          "Include revenue/growth metrics",
          "Highlight cross-functional leadership",
          "Mention specific product areas or industries",
        ],
      },
      {
        title: "Core Competencies",
        content:
          "Product Strategy & Roadmapping | User Research & Analytics | Agile/Scrum Methodologies\nData-Driven Decision Making | Stakeholder Management | Go-to-Market Strategy\nA/B Testing & Experimentation | P&L Management | Technical Product Leadership",
        tips: [
          "Focus on strategic and leadership competencies",
          "Include both hard and soft skills",
          "Align with job posting requirements",
          "Group related skills together",
        ],
      },
      {
        title: "Professional Experience",
        content:
          "[Job Title] | [Company Name] | [City, State] | [Start Date - End Date]\n• Defined and executed product strategy for [product/platform] serving [X] users, increasing engagement by [Y]%\n• Led cross-functional team of [number] engineers, designers, and marketers to deliver [major initiative]\n• Drove [revenue/growth metric] from [$X] to [$Y] through [specific product improvements]\n• Launched [number] features based on user research with [impact on key metrics]\n• Collaborated with executives to align product roadmap with business objectives, resulting in [outcome]",
        tips: [
          "Focus on business outcomes and metrics (revenue, growth, engagement)",
          "Highlight leadership and cross-functional collaboration",
          "Include user research and data-driven decisions",
          "Mention specific methodologies and frameworks used",
          "Show progression from tactical to strategic contributions",
        ],
      },
      {
        title: "Key Achievements",
        content:
          "• [Achievement with specific metric and impact]\n• [Recognition or award received]\n• [Major product launch or initiative led]\n• [Process improvement or innovation implemented]",
        tips: [
          "Dedicate a section to standout achievements",
          "Focus on measurable business impact",
          "Include any industry recognition or awards",
          "Highlight innovations or new processes you introduced",
        ],
      },
      {
        title: "Education & Certifications",
        content:
          "[Degree] in [Major] | [University Name] | [Graduation Year]\nCertifications: [e.g., Certified Scrum Product Owner (CSPO), Product Management Certificate]\nProfessional Development: [Relevant courses, workshops, or training]",
        tips: [
          "Include relevant PM certifications (CSPO, SAFe, etc.)",
          "Mention any technical or business coursework",
          "List ongoing professional development",
        ],
      },
    ],
  },
  {
    id: "marketing-creative",
    name: "Creative Marketing Professional",
    description: "Dynamic template for marketing roles showcasing campaigns, metrics, and creative strategy",
    bestFor: ["Marketing Manager", "Digital Marketing Specialist", "Content Marketing Manager"],
    tier: "premium",
    sections: [
      {
        title: "Professional Summary",
        content:
          "Creative Marketing Professional with [X] years developing and executing data-driven campaigns that drive [key outcomes]. Proven success increasing [metric] by [percentage] through innovative [channels/strategies]. Expertise in [specializations] with passion for [area of focus].",
        tips: [
          "Highlight creativity AND data-driven approach",
          "Include specific marketing channels or specializations",
          "Mention key metrics you've impacted (ROI, leads, conversions)",
          "Show enthusiasm for the industry or type of marketing",
        ],
      },
      {
        title: "Marketing Expertise",
        content:
          "Digital Strategy: [SEO, SEM, Social Media, Email Marketing]\nContent: [Copywriting, Content Strategy, Brand Storytelling]\nAnalytics: [Google Analytics, A/B Testing, Marketing Attribution]\nTools: [HubSpot, Salesforce, Adobe Creative Suite]\nSpecializations: [Growth Marketing, Performance Marketing, Brand Marketing]",
        tips: [
          "Organize by marketing discipline",
          "Include both strategy and execution skills",
          "List tools and platforms you're proficient in",
          "Mention any niche specializations",
        ],
      },
      {
        title: "Professional Experience",
        content:
          "[Job Title] | [Company Name] | [City, State] | [Start Date - End Date]\n• Developed and executed multi-channel marketing campaign that generated [X leads/customers] and [$Y] in revenue\n• Increased [metric] by [percentage] through [specific strategy or channel optimization]\n• Managed [$X] marketing budget across [channels], achieving [ROI or ROAS] of [number]x\n• Created [type of content] that drove [traffic/engagement/conversions], reaching [number] impressions\n• Collaborated with [teams] to launch [product/campaign] resulting in [business outcome]",
        tips: [
          "Quantify impact with metrics (leads, conversions, ROI, revenue)",
          "Highlight successful campaigns with specific outcomes",
          "Include budget management experience",
          "Show cross-functional collaboration",
          "Mention tools and platforms used for each achievement",
        ],
      },
      {
        title: "Notable Campaigns",
        content:
          "[Campaign Name] | [Channel/Platform] | [Year]\n• Brief description of campaign strategy and creative approach\n• Results: [specific metrics with percentages or absolute numbers]\n• Recognition: [any awards or industry recognition]",
        tips: [
          "Showcase 2-3 standout campaigns",
          "Include creative strategy and execution details",
          "Emphasize measurable results",
          "Mention any industry awards or recognition",
        ],
      },
    ],
  },
  {
    id: "data-science-analytical",
    name: "Data Science & Analytics",
    description: "Technical template for data professionals highlighting models, insights, and business impact",
    bestFor: ["Data Scientist", "Data Analyst", "Machine Learning Engineer"],
    tier: "premium",
    sections: [
      {
        title: "Professional Summary",
        content:
          "Data [Scientist/Analyst] with [X] years leveraging advanced analytics and machine learning to drive business decisions. Developed models that [specific impact, e.g., increased revenue by $X or improved accuracy by Y%]. Expertise in [primary tools/languages] with strong background in [domain knowledge].",
        tips: [
          "Emphasize both technical skills and business impact",
          "Include specific model types or analytical methods",
          "Mention domain expertise (finance, healthcare, e-commerce, etc.)",
          "Quantify impact of your work on business metrics",
        ],
      },
      {
        title: "Technical Skills",
        content:
          "Languages: Python, R, SQL, Scala\nML/DL Frameworks: TensorFlow, PyTorch, Scikit-learn, XGBoost\nData Tools: Pandas, NumPy, Apache Spark, Airflow\nVisualization: Tableau, Power BI, Matplotlib, Plotly\nCloud Platforms: AWS (SageMaker, S3, EMR), GCP, Azure\nStatistical Methods: Regression, Classification, Clustering, Time Series, A/B Testing",
        tips: [
          "Separate programming languages from frameworks/tools",
          "Include statistical methods and model types",
          "List visualization and presentation tools",
          "Mention cloud and big data technologies",
        ],
      },
      {
        title: "Professional Experience",
        content:
          "[Job Title] | [Company Name] | [City, State] | [Start Date - End Date]\n• Built [type of model] that improved [business metric] by [percentage], generating [$X] in value\n• Analyzed [data volume/type] to identify patterns that led to [business insight or decision]\n• Deployed [number] ML models to production, serving [scale/volume] predictions daily\n• Collaborated with [stakeholders] to translate business problems into data science solutions\n• Designed and executed [A/B tests/experiments] that informed [product/business decisions]",
        tips: [
          "Connect technical work to business outcomes",
          "Include scale and complexity (data size, model performance)",
          "Mention deployment and production experience",
          "Highlight cross-functional collaboration",
          "Show progression from analysis to strategic insights",
        ],
      },
      {
        title: "Featured Projects & Publications",
        content:
          "[Project Name] | [Technologies Used]\n• Description of problem, approach, and solution\n• Results and impact (accuracy, performance, business value)\n• Publication or presentation details if applicable",
        tips: [
          "Highlight projects that demonstrate diverse skills",
          "Include any published research or conference presentations",
          "Link to GitHub repos or portfolios when possible",
          "Explain both technical approach and business value",
        ],
      },
    ],
  },
  {
    id: "ux-design-portfolio",
    name: "UX/UI Design Portfolio",
    description: "Visual template for designers showcasing process, portfolio, and user-centered outcomes",
    bestFor: ["UX Designer", "UI Designer", "Product Designer"],
    tier: "premium",
    sections: [
      {
        title: "Professional Summary",
        content:
          "User-centered [UX/UI/Product] Designer with [X] years creating intuitive digital experiences for [types of products/users]. Passionate about [design philosophy] with proven track record improving [metrics like usability, conversion, satisfaction] through research-driven design. Proficient in [design tools] and [methodologies].",
        tips: [
          "Emphasize user-centered design approach",
          "Mention types of products or industries",
          "Include measurable impact on user metrics",
          "List key design tools and methodologies",
        ],
      },
      {
        title: "Design Skills",
        content:
          "Design Tools: Figma, Sketch, Adobe Creative Suite, Principle\nPrototyping: Interactive Prototypes, Micro-interactions, Animation\nResearch: User Interviews, Usability Testing, A/B Testing, Analytics\nDesign Systems: Component Libraries, Style Guides, Accessibility Standards\nCollaboration: Cross-functional Teams, Design Workshops, Stakeholder Presentations",
        tips: [
          "Organize by skill category",
          "Include both craft and strategic skills",
          "Mention accessibility and inclusive design",
          "Highlight collaboration and communication abilities",
        ],
      },
      {
        title: "Professional Experience",
        content:
          "[Job Title] | [Company Name] | [City, State] | [Start Date - End Date]\n• Redesigned [feature/product] based on user research, increasing [metric] by [percentage]\n• Led design process from research to implementation for [project], impacting [X] users\n• Conducted [number] user interviews and usability tests to inform design decisions\n• Created comprehensive design system used by [number] designers and developers\n• Collaborated with product and engineering to ship [number] features on schedule",
        tips: [
          "Describe design process and methodology",
          "Include user research and testing activities",
          "Quantify impact on user metrics (task completion, satisfaction, conversion)",
          "Mention collaboration with cross-functional teams",
          "Highlight design system or component library work",
        ],
      },
      {
        title: "Portfolio Highlights",
        content:
          "[Project Name] | [Company/Client] | [Link]\nRole: [Your role and responsibilities]\nChallenge: [User problem or business goal]\nProcess: [Research, ideation, prototyping, testing]\nOutcome: [Impact on users and business metrics]\nTools: [Design tools and methods used]",
        tips: [
          "Include 3-5 diverse portfolio pieces",
          "Tell the story: problem → process → solution → impact",
          "Include links to portfolio site or case studies",
          "Show different types of projects (mobile, web, dashboard, etc.)",
          "Mention any design awards or recognition",
        ],
      },
    ],
  },
  {
    id: "business-analyst-consulting",
    name: "Business Analyst & Consulting",
    description: "Professional template for business analysts emphasizing problem-solving and stakeholder management",
    bestFor: ["Business Analyst", "Consultant", "Strategy Analyst"],
    tier: "pro",
    sections: [
      {
        title: "Professional Summary",
        content:
          "Detail-oriented Business Analyst with [X] years translating business needs into actionable solutions. Proven track record delivering [outcome] through requirements analysis and process optimization. Skilled in [methodologies] with expertise in [tools/domains].",
        tips: [
          "Emphasize analytical and problem-solving skills",
          "Include specific methodologies (Agile, Waterfall, Six Sigma)",
          "Mention domain expertise or industries",
          "Highlight stakeholder management experience",
        ],
      },
      {
        title: "Core Competencies",
        content:
          "Requirements Gathering & Documentation | Process Improvement | Stakeholder Management\nData Analysis & Visualization | Agile/Scrum | Project Management\nBusiness Intelligence | Gap Analysis | Change Management",
        tips: [
          "Focus on analytical and consulting skills",
          "Include both technical and soft skills",
          "Mention specific frameworks or methodologies",
        ],
      },
      {
        title: "Professional Experience",
        content:
          "[Job Title] | [Company Name] | [City, State] | [Start Date - End Date]\n• Analyzed [business process/data] and identified opportunities saving [$X] annually\n• Gathered requirements from [number] stakeholders to define [system/process] specifications\n• Created [deliverables like BRDs, user stories, process flows] that enabled [outcome]\n• Led [number] projects from initiation to delivery, achieving [success metric]\n• Facilitated workshops with [stakeholders] to align on [objectives/solutions]",
        tips: [
          "Quantify cost savings and efficiency gains",
          "Highlight stakeholder engagement and communication",
          "Mention specific deliverables (BRDs, user stories, wireframes)",
          "Show impact on business processes and systems",
        ],
      },
    ],
  },
]

export function getTemplatesForJob(jobTitle: string, tier: "free" | "pro" | "premium"): ResumeTemplate[] {
  if (tier === "free") return []

  return RESUME_TEMPLATES.filter((template) => {
    if (tier === "pro" && template.tier === "premium") return false
    return template.bestFor.some((job) => jobTitle.toLowerCase().includes(job.toLowerCase()))
  })
}
