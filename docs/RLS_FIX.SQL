-- CV Optimizer AI Database Schema - RLS FIX
-- Run this in your Supabase SQL Editor to fix the Row Level Security issue

-- 1. First, let's check and fix the resumes table RLS policy
DROP POLICY IF EXISTS "Users can manage their own resumes" ON resumes;

CREATE POLICY "Users can insert their own resumes" 
  ON resumes FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own resumes" 
  ON resumes FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own resumes" 
  ON resumes FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own resumes" 
  ON resumes FOR DELETE 
  USING (auth.uid() = user_id);

-- 2. Fix audit_reports RLS
DROP POLICY IF EXISTS "Users can manage their own audit reports" ON audit_reports;

CREATE POLICY "Users can insert their own audit reports" 
  ON audit_reports FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own audit reports" 
  ON audit_reports FOR SELECT 
  USING (auth.uid() = user_id);

-- 3. Fix user_stats RLS
DROP POLICY IF EXISTS "Users can view their own stats" ON user_stats;

CREATE POLICY "Users can insert their own stats" 
  ON user_stats FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own stats" 
  ON user_stats FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own stats" 
  ON user_stats FOR UPDATE 
  USING (auth.uid() = user_id);

-- 4. IMPORTANT: Storage bucket policies
-- Go to Supabase Dashboard > Storage > resumes bucket > Policies
-- Add these policies manually in the UI:

-- Policy 1: "Users can upload their own resumes"
-- Operation: INSERT
-- Policy definition:
-- bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text

-- Policy 2: "Users can view their own resumes"  
-- Operation: SELECT
-- Policy definition:
-- bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text

-- Policy 3: "Users can delete their own resumes"
-- Operation: DELETE  
-- Policy definition:
-- bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text
