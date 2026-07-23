-- ============================================================
-- Migration 001: Create water_points table
-- Run this first in Supabase SQL Editor
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE water_type AS ENUM ('fountain', 'well', 'tap', 'river', 'other');
CREATE TYPE water_quality AS ENUM ('good', 'unknown', 'poor');

-- Main table
CREATE TABLE water_points (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,
  type         water_type NOT NULL DEFAULT 'other',
  quality      water_quality NOT NULL DEFAULT 'unknown',
  latitude     FLOAT8 NOT NULL,
  longitude    FLOAT8 NOT NULL,
  description  TEXT,
  is_seasonal  BOOLEAN NOT NULL DEFAULT FALSE,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  added_by     TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER water_points_updated_at
  BEFORE UPDATE ON water_points
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Indexes
CREATE INDEX idx_water_points_location ON water_points (latitude, longitude);
CREATE INDEX idx_water_points_active ON water_points (is_active);

-- Row Level Security (open read/write — lock down when auth is added)
ALTER TABLE water_points ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read" ON water_points FOR SELECT USING (true);
CREATE POLICY "Public insert" ON water_points FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update" ON water_points FOR UPDATE USING (true);
