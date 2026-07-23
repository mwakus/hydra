-- ============================================================
-- Migration 003: Enable Supabase Realtime on water_points
-- ============================================================

ALTER TABLE water_points REPLICA IDENTITY FULL;

-- After running this, go to Supabase Dashboard:
-- Database → Replication → Toggle ON for "water_points"
-- This allows all clients to receive live INSERT/UPDATE/DELETE events.
