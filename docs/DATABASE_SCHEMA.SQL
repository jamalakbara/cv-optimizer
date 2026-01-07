-- 1. Create a table for Resumes (Master CVs)
CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  raw_text TEXT NOT NULL,          -- The parsed text from the PDF
  supabase_url TEXT,              -- URL to the original file in Supabase Storage
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create a table for Audit Reports (AI Optimizations)
CREATE TABLE audit_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
  job_description_text TEXT NOT NULL,
  
  -- The AI Output Data
  ats_score INTEGER CHECK (ats_score >= 0 AND ats_score <= 100),
  missing_keywords TEXT[],        -- Array of skills identified as missing
  weak_bullets JSONB,             -- List of original vs. suggested rewrites
  gap_analysis TEXT,              -- High-level career advice from the AI
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable Row Level Security (RLS)
-- This ensures users can only see their own resumes and reports.
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_reports ENABLE ROW LEVEL SECURITY;

-- 4. Create Security Policies
CREATE POLICY "Users can manage their own resumes" 
  ON resumes FOR ALL 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own audit reports" 
  ON audit_reports FOR ALL 
  USING (auth.uid() = user_id);

-- 5. Create a function to auto-update 'updated_at'
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_resumes_modtime 
  BEFORE UPDATE ON resumes 
  FOR EACH ROW EXECUTE PROCEDURE update_modified_column();