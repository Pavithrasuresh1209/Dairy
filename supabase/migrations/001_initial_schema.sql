-- ============================================================
-- Pavi's Little Book of Us — Initial Schema
-- Run this in your Supabase SQL Editor (or via supabase db push)
-- ============================================================

-- ── Extensions ───────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Tables ───────────────────────────────────────────────────

-- 1. Admin profiles (linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS admin_profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Submissions — one row per friend who submits
CREATE TABLE IF NOT EXISTS submissions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name   TEXT NOT NULL
              CONSTRAINT full_name_not_empty CHECK (char_length(TRIM(full_name)) >= 1)
              CONSTRAINT full_name_max       CHECK (char_length(full_name) <= 100),
  nickname    TEXT   CONSTRAINT nickname_max    CHECK (char_length(nickname)   <= 50),
  phone       TEXT   CONSTRAINT phone_max       CHECK (char_length(phone)      <= 30),
  email       TEXT   CONSTRAINT email_max       CHECK (char_length(email)      <= 200),
  birthday    TEXT   CONSTRAINT birthday_max    CHECK (char_length(birthday)   <= 20),
  department  TEXT   CONSTRAINT dept_max        CHECK (char_length(department) <= 100),
  address     TEXT   CONSTRAINT address_max     CHECK (char_length(address)    <= 300),
  ip_hash     TEXT,  -- SHA-256 of IP, stored only for abuse prevention
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Memory answers — one row per question answer
CREATE TABLE IF NOT EXISTS submission_memories (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  submission_id   UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  question_key    TEXT NOT NULL CONSTRAINT qkey_max CHECK (char_length(question_key) <= 50),
  answer          TEXT NOT NULL CONSTRAINT answer_max CHECK (char_length(answer) <= 2000),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Photo metadata — photos live in Storage, metadata here
CREATE TABLE IF NOT EXISTS submission_photos (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  submission_id   UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  storage_path    TEXT NOT NULL,
  caption         TEXT NOT NULL DEFAULT ''
                  CONSTRAINT caption_max CHECK (char_length(caption) <= 200),
  sort_order      INTEGER NOT NULL DEFAULT 0,
  file_size       INTEGER CONSTRAINT file_size_positive CHECK (file_size > 0),
  mime_type       TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Gift data — serialized gift designer state
CREATE TABLE IF NOT EXISTS submission_gifts (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  submission_id   UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  gift_type       TEXT NOT NULL
                  CONSTRAINT gift_type_valid CHECK (gift_type IN ('card','box','coupons','scrapbook')),
  gift_data       JSONB NOT NULL DEFAULT '{}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Indexes ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_submission_memories_sub  ON submission_memories(submission_id);
CREATE INDEX IF NOT EXISTS idx_submission_photos_sub    ON submission_photos(submission_id);
CREATE INDEX IF NOT EXISTS idx_submission_photos_order  ON submission_photos(submission_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_submission_gifts_sub     ON submission_gifts(submission_id);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at ON submissions(submitted_at DESC);

-- ── Row Level Security ────────────────────────────────────────
-- Enable RLS on every table
ALTER TABLE admin_profiles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions          ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_memories  ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_photos    ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_gifts     ENABLE ROW LEVEL SECURITY;

-- Helper: authenticated admin check
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- admin_profiles: only the owner can see/edit their own row
CREATE POLICY "admin_view_own_profile"
  ON admin_profiles FOR SELECT TO authenticated
  USING (id = auth.uid());

-- (service role key bypasses RLS entirely — that's how Edge Functions seed admin)

-- submissions: admin full access, public blocked
CREATE POLICY "admin_read_submissions"
  ON submissions FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "admin_delete_submissions"
  ON submissions FOR DELETE TO authenticated
  USING (is_admin());

-- No INSERT policy for authenticated or anon — Edge Function uses service role

-- submission_memories: admin read/delete only
CREATE POLICY "admin_read_memories"
  ON submission_memories FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "admin_delete_memories"
  ON submission_memories FOR DELETE TO authenticated
  USING (is_admin());

-- submission_photos: admin read/delete only
CREATE POLICY "admin_read_photos"
  ON submission_photos FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "admin_delete_photos"
  ON submission_photos FOR DELETE TO authenticated
  USING (is_admin());

-- submission_gifts: admin read/delete only
CREATE POLICY "admin_read_gifts"
  ON submission_gifts FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "admin_delete_gifts"
  ON submission_gifts FOR DELETE TO authenticated
  USING (is_admin());

-- ── Storage bucket ────────────────────────────────────────────
-- Run these in the Supabase SQL editor (storage schema)

INSERT INTO storage.buckets (id, name, public)
VALUES ('memory-photos', 'memory-photos', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: only authenticated admin can read/delete
-- (Edge Function with service role handles writes — bypasses RLS)
CREATE POLICY "admin_read_storage"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'memory-photos' AND is_admin());

CREATE POLICY "admin_delete_storage"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'memory-photos' AND is_admin());

