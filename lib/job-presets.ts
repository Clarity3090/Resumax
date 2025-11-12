export interface JobPreset {
  id: string
  title: string
  category: string
  keywords: string[]
}

export const JOB_CATEGORIES = [
  "Software & IT",
  "Engineering",
  "Business & Management",
  "Marketing & Sales",
  "Design & Creative",
  "Healthcare",
  "Finance & Accounting",
  "Education",
  "Customer Service",
  "Operations & Logistics",
  "Human Resources",
  "Legal",
  "Data & Analytics",
  "Product Management",
  "Other",
] as const

export const JOB_PRESETS: JobPreset[] = [
  // Software & IT
  {
    id: "software-engineer",
    title: "Software Engineer",
    category: "Software & IT",
    keywords: ["coding", "programming", "development"],
  },
  {
    id: "senior-software-engineer",
    title: "Senior Software Engineer",
    category: "Software & IT",
    keywords: ["architecture", "leadership", "mentoring"],
  },
  {
    id: "frontend-developer",
    title: "Frontend Developer",
    category: "Software & IT",
    keywords: ["react", "javascript", "ui"],
  },
  {
    id: "backend-developer",
    title: "Backend Developer",
    category: "Software & IT",
    keywords: ["api", "database", "server"],
  },
  {
    id: "full-stack-developer",
    title: "Full Stack Developer",
    category: "Software & IT",
    keywords: ["frontend", "backend", "database"],
  },
  {
    id: "devops-engineer",
    title: "DevOps Engineer",
    category: "Software & IT",
    keywords: ["ci/cd", "kubernetes", "cloud"],
  },
  {
    id: "cloud-engineer",
    title: "Cloud Engineer",
    category: "Software & IT",
    keywords: ["aws", "azure", "infrastructure"],
  },
  {
    id: "mobile-developer",
    title: "Mobile Developer",
    category: "Software & IT",
    keywords: ["ios", "android", "mobile"],
  },
  {
    id: "qa-engineer",
    title: "QA Engineer",
    category: "Software & IT",
    keywords: ["testing", "automation", "quality"],
  },
  {
    id: "security-engineer",
    title: "Security Engineer",
    category: "Software & IT",
    keywords: ["cybersecurity", "penetration", "vulnerability"],
  },
  {
    id: "site-reliability-engineer",
    title: "Site Reliability Engineer",
    category: "Software & IT",
    keywords: ["sre", "monitoring", "reliability"],
  },

  // Data & Analytics
  {
    id: "data-scientist",
    title: "Data Scientist",
    category: "Data & Analytics",
    keywords: ["machine learning", "python", "analytics"],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    category: "Data & Analytics",
    keywords: ["sql", "reporting", "visualization"],
  },
  {
    id: "data-engineer",
    title: "Data Engineer",
    category: "Data & Analytics",
    keywords: ["pipelines", "etl", "big data"],
  },
  {
    id: "machine-learning-engineer",
    title: "Machine Learning Engineer",
    category: "Data & Analytics",
    keywords: ["ai", "ml", "models"],
  },
  {
    id: "business-intelligence-analyst",
    title: "Business Intelligence Analyst",
    category: "Data & Analytics",
    keywords: ["tableau", "power bi", "insights"],
  },

  // Product Management
  {
    id: "product-manager",
    title: "Product Manager",
    category: "Product Management",
    keywords: ["roadmap", "strategy", "features"],
  },
  {
    id: "senior-product-manager",
    title: "Senior Product Manager",
    category: "Product Management",
    keywords: ["leadership", "vision", "execution"],
  },
  {
    id: "technical-product-manager",
    title: "Technical Product Manager",
    category: "Product Management",
    keywords: ["technical", "api", "development"],
  },
  {
    id: "product-owner",
    title: "Product Owner",
    category: "Product Management",
    keywords: ["agile", "scrum", "backlog"],
  },

  // Design & Creative
  {
    id: "ux-designer",
    title: "UX Designer",
    category: "Design & Creative",
    keywords: ["user experience", "wireframes", "prototypes"],
  },
  {
    id: "ui-designer",
    title: "UI Designer",
    category: "Design & Creative",
    keywords: ["visual design", "figma", "interface"],
  },
  {
    id: "graphic-designer",
    title: "Graphic Designer",
    category: "Design & Creative",
    keywords: ["branding", "illustration", "creative"],
  },
  {
    id: "product-designer",
    title: "Product Designer",
    category: "Design & Creative",
    keywords: ["ux/ui", "product", "design"],
  },
  {
    id: "web-designer",
    title: "Web Designer",
    category: "Design & Creative",
    keywords: ["web", "responsive", "css"],
  },

  // Marketing & Sales
  {
    id: "marketing-manager",
    title: "Marketing Manager",
    category: "Marketing & Sales",
    keywords: ["campaigns", "strategy", "growth"],
  },
  {
    id: "digital-marketing-specialist",
    title: "Digital Marketing Specialist",
    category: "Marketing & Sales",
    keywords: ["seo", "sem", "social media"],
  },
  {
    id: "content-marketing-manager",
    title: "Content Marketing Manager",
    category: "Marketing & Sales",
    keywords: ["content", "writing", "strategy"],
  },
  {
    id: "sales-manager",
    title: "Sales Manager",
    category: "Marketing & Sales",
    keywords: ["revenue", "team", "targets"],
  },
  {
    id: "account-executive",
    title: "Account Executive",
    category: "Marketing & Sales",
    keywords: ["b2b", "sales", "clients"],
  },
  {
    id: "business-development-manager",
    title: "Business Development Manager",
    category: "Marketing & Sales",
    keywords: ["partnerships", "growth", "strategy"],
  },

  // Business & Management
  {
    id: "project-manager",
    title: "Project Manager",
    category: "Business & Management",
    keywords: ["planning", "execution", "delivery"],
  },
  {
    id: "operations-manager",
    title: "Operations Manager",
    category: "Business & Management",
    keywords: ["processes", "efficiency", "logistics"],
  },
  {
    id: "business-analyst",
    title: "Business Analyst",
    category: "Business & Management",
    keywords: ["requirements", "analysis", "documentation"],
  },
  {
    id: "program-manager",
    title: "Program Manager",
    category: "Business & Management",
    keywords: ["programs", "coordination", "stakeholders"],
  },
  {
    id: "consultant",
    title: "Consultant",
    category: "Business & Management",
    keywords: ["advisory", "strategy", "solutions"],
  },

  // Engineering (Non-Software)
  {
    id: "mechanical-engineer",
    title: "Mechanical Engineer",
    category: "Engineering",
    keywords: ["cad", "design", "manufacturing"],
  },
  {
    id: "electrical-engineer",
    title: "Electrical Engineer",
    category: "Engineering",
    keywords: ["circuits", "power", "electronics"],
  },
  {
    id: "civil-engineer",
    title: "Civil Engineer",
    category: "Engineering",
    keywords: ["infrastructure", "construction", "design"],
  },
  {
    id: "industrial-engineer",
    title: "Industrial Engineer",
    category: "Engineering",
    keywords: ["optimization", "process", "efficiency"],
  },

  // Finance & Accounting
  {
    id: "financial-analyst",
    title: "Financial Analyst",
    category: "Finance & Accounting",
    keywords: ["modeling", "forecasting", "analysis"],
  },
  {
    id: "accountant",
    title: "Accountant",
    category: "Finance & Accounting",
    keywords: ["bookkeeping", "tax", "reporting"],
  },
  {
    id: "investment-banker",
    title: "Investment Banker",
    category: "Finance & Accounting",
    keywords: ["m&a", "deals", "valuation"],
  },
  {
    id: "financial-planner",
    title: "Financial Planner",
    category: "Finance & Accounting",
    keywords: ["wealth", "planning", "advisory"],
  },

  // Human Resources
  {
    id: "hr-manager",
    title: "HR Manager",
    category: "Human Resources",
    keywords: ["recruitment", "employee relations", "hr"],
  },
  {
    id: "recruiter",
    title: "Recruiter",
    category: "Human Resources",
    keywords: ["hiring", "talent", "sourcing"],
  },
  {
    id: "talent-acquisition-specialist",
    title: "Talent Acquisition Specialist",
    category: "Human Resources",
    keywords: ["recruiting", "candidates", "pipeline"],
  },

  // Healthcare
  {
    id: "registered-nurse",
    title: "Registered Nurse",
    category: "Healthcare",
    keywords: ["patient care", "medical", "nursing"],
  },
  {
    id: "physician",
    title: "Physician",
    category: "Healthcare",
    keywords: ["doctor", "diagnosis", "treatment"],
  },
  {
    id: "medical-assistant",
    title: "Medical Assistant",
    category: "Healthcare",
    keywords: ["clinical", "administrative", "support"],
  },

  // Education
  {
    id: "teacher",
    title: "Teacher",
    category: "Education",
    keywords: ["instruction", "curriculum", "classroom"],
  },
  {
    id: "professor",
    title: "Professor",
    category: "Education",
    keywords: ["research", "teaching", "academia"],
  },
  {
    id: "instructional-designer",
    title: "Instructional Designer",
    category: "Education",
    keywords: ["learning", "elearning", "training"],
  },

  // Customer Service
  {
    id: "customer-success-manager",
    title: "Customer Success Manager",
    category: "Customer Service",
    keywords: ["retention", "satisfaction", "clients"],
  },
  {
    id: "customer-support-specialist",
    title: "Customer Support Specialist",
    category: "Customer Service",
    keywords: ["support", "troubleshooting", "helpdesk"],
  },

  // Legal
  {
    id: "lawyer",
    title: "Lawyer",
    category: "Legal",
    keywords: ["legal", "counsel", "litigation"],
  },
  {
    id: "paralegal",
    title: "Paralegal",
    category: "Legal",
    keywords: ["legal research", "documentation", "support"],
  },
]
