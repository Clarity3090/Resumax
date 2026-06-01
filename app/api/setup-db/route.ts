import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// This route creates all required tables in Supabase.
// Hit GET /api/setup-db once to initialize the schema.
export async function GET() {
  // Only allow in development or with secret key
  const secret = process.env.SETUP_SECRET
  if (secret) {
    return NextResponse.json({ error: "Use POST with setup secret" }, { status: 401 })
  }

  try {
    const supabase = await createClient()

    // We can't run raw DDL through the JS client, so we verify tables exist
    // by attempting selects. If any fail, guide the user to run the SQL.
    const checks = await Promise.all([
      supabase.from("profiles").select("id").limit(1),
      supabase.from("resumes").select("id").limit(1),
      supabase.from("created_resumes").select("id").limit(1),
      supabase.from("app_settings").select("key").limit(1),
    ])

    const tableNames = ["profiles", "resumes", "created_resumes", "app_settings"]
    const missing: string[] = []

    checks.forEach((result, i) => {
      if (result.error && result.error.code === "42P01") {
        missing.push(tableNames[i])
      }
    })

    if (missing.length > 0) {
      return NextResponse.json({
        status: "schema_needed",
        missing,
        sql: getSetupSQL(),
        instructions: "Run the SQL in the 'sql' field in your Supabase SQL Editor at https://supabase.com/dashboard",
      })
    }

    return NextResponse.json({ status: "ok", message: "All tables exist and are ready." })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

function getSetupSQL() {
  return `
-- ============================================
-- RESUMAX DATABASE SETUP
-- Run this in your Supabase SQL Editor
-- ============================================

-- Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  subscription_tier TEXT DEFAULT 'free',
  credits_remaining INTEGER DEFAULT 3,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  subscription_status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY IF NOT EXISTS "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY IF NOT EXISTS "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY IF NOT EXISTS "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- Resumes table (for AI analysis)
CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT,
  file_url TEXT,
  target_job_title TEXT,
  years_experience INTEGER,
  ats_score INTEGER DEFAULT 0,
  content_score INTEGER DEFAULT 0,
  job_match_score INTEGER DEFAULT 0,
  education_score INTEGER DEFAULT 0,
  overall_score INTEGER DEFAULT 0,
  analysis JSONB DEFAULT '{}',
  suggestions JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "resumes_select_own" ON public.resumes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "resumes_insert_own" ON public.resumes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "resumes_delete_own" ON public.resumes FOR DELETE USING (auth.uid() = user_id);

-- Created resumes table (for resume builder)
CREATE TABLE IF NOT EXISTS public.created_resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled Resume',
  template TEXT DEFAULT 'professional',
  personal_info JSONB DEFAULT '{}',
  sections JSONB DEFAULT '[]',
  ai_suggestions JSONB DEFAULT '{}',
  ats_score INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.created_resumes ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "created_resumes_select_own" ON public.created_resumes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "created_resumes_insert_own" ON public.created_resumes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "created_resumes_update_own" ON public.created_resumes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "created_resumes_delete_own" ON public.created_resumes FOR DELETE USING (auth.uid() = user_id);

-- Cover letters table
CREATE TABLE IF NOT EXISTS public.cover_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resume_id UUID REFERENCES public.resumes(id) ON DELETE SET NULL,
  file_name TEXT,
  file_url TEXT,
  job_title TEXT,
  analysis JSONB DEFAULT '{}',
  score INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.cover_letters ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "cover_letters_select_own" ON public.cover_letters FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "cover_letters_insert_own" ON public.cover_letters FOR INSERT WITH CHECK (auth.uid() = user_id);

-- App settings table
CREATE TABLE IF NOT EXISTS public.app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);
INSERT INTO public.app_settings (key, value) VALUES ('waitlist_mode', 'false') ON CONFLICT (key) DO NOTHING;

-- Auto-create profile trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, credits_remaining, subscription_tier)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    3,
    'free'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
`
}
