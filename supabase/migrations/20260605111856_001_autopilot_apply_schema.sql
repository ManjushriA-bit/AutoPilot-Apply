/*
# AutoPilot Apply - Initial Schema

1. New Tables
- `profiles`: User profile data linked to auth.users
  - `id` (uuid, PK, references auth.users)
  - `name` (text)
  - `email` (text)
  - `created_at` (timestamptz)
- `resumes`: Uploaded resume data and AI analysis results
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, NOT NULL DEFAULT auth.uid())
  - `file_url` (text)
  - `file_name` (text)
  - `uploaded_at` (timestamptz)
  - `status` (text, default 'uploaded')
  - `analysis` (jsonb, nullable - stores AI analysis results)
- `job_matches`: AI-matched job recommendations
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, NOT NULL DEFAULT auth.uid())
  - `company` (text)
  - `role` (text)
  - `score` (integer)
  - `reason` (text)
  - `status` (text, default 'recommended')
  - `location` (text, default 'Remote')
  - `created_at` (timestamptz)
- `cover_letters`: AI-generated cover letters
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, NOT NULL DEFAULT auth.uid())
  - `company` (text)
  - `role` (text)
  - `content` (text)
  - `created_at` (timestamptz)
- `applications`: Tracked job applications
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, NOT NULL DEFAULT auth.uid())
  - `company` (text)
  - `role` (text)
  - `status` (text, default 'applied')
  - `applied_at` (timestamptz)
- `skill_gaps`: Skill gap analysis data
  - `id` (uuid, PK)
  - `user_id` (uuid, FK to auth.users, NOT NULL DEFAULT auth.uid())
  - `target_role` (text)
  - `missing_skills` (jsonb)
  - `current_level` (integer, default 0)
  - `target_level` (integer, default 100)
  - `roadmap` (jsonb, nullable)
  - `created_at` (timestamptz)

2. Security
- RLS enabled on all tables
- Owner-scoped CRUD policies on all tables (authenticated users can only access their own data)
- profiles table uses auth.uid() = id for ownership (1:1 with auth.users)
*/

-- Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text,
  email text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Resumes
CREATE TABLE IF NOT EXISTS resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  file_url text,
  file_name text,
  uploaded_at timestamptz DEFAULT now(),
  status text NOT NULL DEFAULT 'uploaded',
  analysis jsonb
);

ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_resumes" ON resumes;
CREATE POLICY "select_own_resumes" ON resumes FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_resumes" ON resumes;
CREATE POLICY "insert_own_resumes" ON resumes FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_resumes" ON resumes;
CREATE POLICY "update_own_resumes" ON resumes FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_resumes" ON resumes;
CREATE POLICY "delete_own_resumes" ON resumes FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Job Matches
CREATE TABLE IF NOT EXISTS job_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  company text NOT NULL,
  role text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  reason text,
  status text NOT NULL DEFAULT 'recommended',
  location text NOT NULL DEFAULT 'Remote',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE job_matches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_job_matches" ON job_matches;
CREATE POLICY "select_own_job_matches" ON job_matches FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_job_matches" ON job_matches;
CREATE POLICY "insert_own_job_matches" ON job_matches FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_job_matches" ON job_matches;
CREATE POLICY "update_own_job_matches" ON job_matches FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_job_matches" ON job_matches;
CREATE POLICY "delete_own_job_matches" ON job_matches FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Cover Letters
CREATE TABLE IF NOT EXISTS cover_letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  company text NOT NULL,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE cover_letters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_cover_letters" ON cover_letters;
CREATE POLICY "select_own_cover_letters" ON cover_letters FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_cover_letters" ON cover_letters;
CREATE POLICY "insert_own_cover_letters" ON cover_letters FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_cover_letters" ON cover_letters;
CREATE POLICY "update_own_cover_letters" ON cover_letters FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_cover_letters" ON cover_letters;
CREATE POLICY "delete_own_cover_letters" ON cover_letters FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Applications
CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  company text NOT NULL,
  role text NOT NULL,
  status text NOT NULL DEFAULT 'applied',
  applied_at timestamptz DEFAULT now()
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_applications" ON applications;
CREATE POLICY "select_own_applications" ON applications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_applications" ON applications;
CREATE POLICY "insert_own_applications" ON applications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_applications" ON applications;
CREATE POLICY "update_own_applications" ON applications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_applications" ON applications;
CREATE POLICY "delete_own_applications" ON applications FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Skill Gaps
CREATE TABLE IF NOT EXISTS skill_gaps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  target_role text NOT NULL,
  missing_skills jsonb NOT NULL DEFAULT '[]',
  current_level integer NOT NULL DEFAULT 0,
  target_level integer NOT NULL DEFAULT 100,
  roadmap jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE skill_gaps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_skill_gaps" ON skill_gaps;
CREATE POLICY "select_own_skill_gaps" ON skill_gaps FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_skill_gaps" ON skill_gaps;
CREATE POLICY "insert_own_skill_gaps" ON skill_gaps FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_skill_gaps" ON skill_gaps;
CREATE POLICY "update_own_skill_gaps" ON skill_gaps FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_skill_gaps" ON skill_gaps;
CREATE POLICY "delete_own_skill_gaps" ON skill_gaps FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
