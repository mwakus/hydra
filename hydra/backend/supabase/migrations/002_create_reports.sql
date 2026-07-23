-- ============================================================
-- Migration 002: Create reports table + auto-deactivate trigger
-- ============================================================

CREATE TYPE report_reason AS ENUM ('gone', 'poor_quality', 'wrong_location', 'other');

CREATE TABLE reports (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  water_point_id  UUID NOT NULL REFERENCES water_points(id) ON DELETE CASCADE,
  reason          report_reason NOT NULL DEFAULT 'other',
  comment         TEXT,
  reported_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reports_water_point ON reports (water_point_id);

-- RLS
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read" ON reports FOR SELECT USING (true);
CREATE POLICY "Public insert" ON reports FOR INSERT WITH CHECK (true);

-- Auto-deactivate water point after 3+ reports
CREATE OR REPLACE FUNCTION check_auto_deactivate()
RETURNS TRIGGER AS $$
DECLARE
  report_count INT;
BEGIN
  SELECT COUNT(*) INTO report_count
  FROM reports
  WHERE water_point_id = NEW.water_point_id;

  IF report_count >= 3 THEN
    UPDATE water_points
    SET is_active = FALSE
    WHERE id = NEW.water_point_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_deactivate_on_report
  AFTER INSERT ON reports
  FOR EACH ROW EXECUTE FUNCTION check_auto_deactivate();
