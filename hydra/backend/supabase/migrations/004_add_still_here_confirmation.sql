-- ============================================================
-- Migration 004: Positive confirmation ('still_here') on report_reason
--
-- Debloque le critere "volume de confirmations recentes" du score de fiabilite
-- (voir apps/mobile/src/utils/reliabilityScore.ts), qui n'avait jusqu'ici aucune
-- source de donnees positive : la table `reports` ne contenait que des
-- signalements negatifs (gone/poor_quality/wrong_location/other). On reutilise
-- la meme table plutot que d'en creer une nouvelle : un report avec
-- reason='still_here' EST une confirmation.
-- ============================================================

-- 1) Nouvelle valeur d'enum
ALTER TYPE report_reason ADD VALUE IF NOT EXISTS 'still_here';

-- 2) IMPORTANT — correctif du trigger de desactivation automatique (migration 002) :
-- il comptait TOUS les reports d'un point sans distinction de raison. Sans ce
-- correctif, 3 confirmations positives "still_here" desactiveraient un point
-- pourtant bien confirme (is_active = false) — l'exact oppose du but recherche.
-- On exclut desormais 'still_here' du compte de signalements.
CREATE OR REPLACE FUNCTION check_auto_deactivate()
RETURNS TRIGGER AS $$
DECLARE
  report_count INT;
BEGIN
  SELECT COUNT(*) INTO report_count
  FROM reports
  WHERE water_point_id = NEW.water_point_id
    AND reason <> 'still_here';

  IF report_count >= 3 THEN
    UPDATE water_points
    SET is_active = FALSE
    WHERE id = NEW.water_point_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
