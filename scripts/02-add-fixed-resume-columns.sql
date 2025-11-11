-- Add columns for fixed resume content
ALTER TABLE resumes
ADD COLUMN IF NOT EXISTS fixed_content TEXT,
ADD COLUMN IF NOT EXISTS fixed_url TEXT,
ADD COLUMN IF NOT EXISTS fixed_at TIMESTAMPTZ;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_resumes_fixed_at ON resumes(fixed_at);
