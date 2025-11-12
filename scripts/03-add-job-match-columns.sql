-- Add columns for job-specific analysis
ALTER TABLE resumes
ADD COLUMN IF NOT EXISTS target_job_title VARCHAR(255),
ADD COLUMN IF NOT EXISTS years_experience INTEGER,
ADD COLUMN IF NOT EXISTS ats_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS content_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS job_match_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS education_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS overall_score INTEGER DEFAULT 0;

-- Update existing resumes to have default scores if null
UPDATE resumes
SET 
  ats_score = COALESCE(ats_score, 0),
  content_score = COALESCE(content_score, 0),
  job_match_score = COALESCE(job_match_score, 0),
  education_score = COALESCE(education_score, 0),
  overall_score = COALESCE(overall_score, 0)
WHERE ats_score IS NULL OR content_score IS NULL OR job_match_score IS NULL;
