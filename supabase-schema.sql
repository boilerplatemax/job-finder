-- ============================================
-- OpenClaw Jobs — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================

-- Jobs table: stores all scraped jobs
CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  posted_date TIMESTAMPTZ,
  source TEXT NOT NULL DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  is_remote BOOLEAN DEFAULT FALSE,
  score REAL DEFAULT 0,
  salary TEXT DEFAULT '',
  job_type TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Decisions table: tracks accept/reject per job
CREATE TABLE IF NOT EXISTS decisions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  decision TEXT NOT NULL CHECK (decision IN ('accepted', 'rejected')),
  applied BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(job_id)  -- one decision per job
);

-- Preferences table: aggregated learning data
CREATE TABLE IF NOT EXISTS preferences (
  key TEXT PRIMARY KEY,
  category TEXT NOT NULL,  -- 'tag', 'source', 'location', 'job_type', 'remote', 'total'
  accepted INT DEFAULT 0,
  rejected INT DEFAULT 0
);

-- Index for fast job queries
CREATE INDEX IF NOT EXISTS idx_jobs_source ON jobs(source);
CREATE INDEX IF NOT EXISTS idx_jobs_score ON jobs(score DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_created ON jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_decisions_job ON decisions(job_id);

-- Enable Row Level Security (public read for now, single-user app)
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE preferences ENABLE ROW LEVEL SECURITY;

-- Allow anonymous read/write (single-user app, no auth needed)
CREATE POLICY "Allow all on jobs" ON jobs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on decisions" ON decisions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on preferences" ON preferences FOR ALL USING (true) WITH CHECK (true);
