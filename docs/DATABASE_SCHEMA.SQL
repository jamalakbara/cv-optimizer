-- CV Optimizer AI Database Schema
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/YOUR_PROJECT/sql

-- 1. Create Resumes table
CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  supabase_url TEXT,                 -- URL to the PDF in Supabase Storage
  raw_text TEXT,                     -- The parsed text from the PDF
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Audit Reports table
CREATE TABLE IF NOT EXISTS audit_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  resume_id UUID REFERENCES resumes(id) ON DELETE SET NULL,
  job_description_text TEXT NOT NULL,
  
  -- AI Output Data
  ats_score INTEGER CHECK (ats_score >= 0 AND ats_score <= 100),
  missing_keywords TEXT[],
  weak_bullets JSONB,
  gap_analysis TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create User Stats table (for usage tracking)
CREATE TABLE IF NOT EXISTS user_stats (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  free_audits_used INTEGER DEFAULT 0,
  is_pro BOOLEAN DEFAULT false,
  subscription_end_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;

-- 5. Create Security Policies (drop first if exists)
DROP POLICY IF EXISTS "Users can manage their own resumes" ON resumes;
DROP POLICY IF EXISTS "Users can manage their own audit reports" ON audit_reports;
DROP POLICY IF EXISTS "Users can view their own stats" ON user_stats;

CREATE POLICY "Users can manage their own resumes" 
  ON resumes FOR ALL 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own audit reports" 
  ON audit_reports FOR ALL 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own stats" 
  ON user_stats FOR ALL 
  USING (auth.uid() = user_id);

-- 6. Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 7. Create triggers
DROP TRIGGER IF EXISTS update_resumes_modtime ON resumes;
DROP TRIGGER IF EXISTS update_user_stats_modtime ON user_stats;

CREATE TRIGGER update_resumes_modtime 
  BEFORE UPDATE ON resumes 
  FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

CREATE TRIGGER update_user_stats_modtime 
  BEFORE UPDATE ON user_stats 
  FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

-- 8. Create function to auto-create user_stats on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_stats (user_id, free_audits_used, is_pro)
  VALUES (NEW.id, 0, false);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- 10. Create Storage bucket for resumes (run this separately in Storage settings)
-- Or use Supabase Dashboard: Storage > Create Bucket > Name: "resumes" > Public: Yes