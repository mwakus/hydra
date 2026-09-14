// packages/shared/types.ts
// Shared TypeScript types used by both web and mobile apps.

export type WaterType = 'fountain' | 'well' | 'tap' | 'river' | 'other';
export type WaterQuality = 'good' | 'unknown' | 'poor';
// 'still_here' = confirmation positive ("toujours la"), pas un signalement negatif —
// voir apps/mobile/src/utils/reliabilityScore.ts pour comment il est distingue des
// 3 autres raisons (negatives) dans le calcul du score de fiabilite. Ajoute par la
// migration SQL 004_add_still_here_confirmation.sql (appliquee au projet live le
// 2026-09-14 — elle existait comme fichier dans le repo depuis un moment mais
// n'avait jamais ete reellement executee sur Supabase avant cette date).
export type ReportType = 'gone' | 'poor_quality' | 'wrong_location' | 'other' | 'still_here';

export interface WaterPoint {
  id: string;
  name: string;
  type: WaterType;
  quality: WaterQuality;
  latitude: number;
  longitude: number;
  description?: string;
  photo_url?: string;
  is_seasonal: boolean;
  is_active: boolean;
  added_by?: string;
  created_at: string;
  updated_at: string;
}

export interface NewWaterPoint {
  name: string;
  type: WaterType;
  quality: WaterQuality;
  latitude: number;
  longitude: number;
  description?: string;
  photo_url?: string;
  is_seasonal?: boolean;
}

// IMPORTANT — verifie directement contre le schema live du projet Supabase le
// 2026-09-14 (information_schema.columns) : la colonne s'appelle bien `reason`
// (enum report_reason) et `reported_at`, exactement comme le definissent les
// migrations 002_create_reports.sql / 004_add_still_here_confirmation.sql.
// Une version anterieure de ce fichier affirmait le contraire ("confirme via un
// insert live") — c'etait faux, et ca cassait silencieusement tout le flux de
// signalement/confirmation (insert refuse par Postgres : colonne "type"
// inexistante). Ne pas renommer ces champs sans re-verifier le schema reel.
export interface Report {
  id: string;
  water_point_id: string;
  reason: ReportType;
  comment?: string;
  reported_at: string;
}

export interface NewReport {
  water_point_id: string;
  reason: ReportType;
  comment?: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export const WATER_TYPE_LABELS: Record<WaterType, string> = {
  fountain: '⛲ Fountain',
  well: '🪣 Well',
  tap: '🚰 Tap',
  river: '🏞️ River / Stream',
  other: '💧 Other',
};

export const WATER_QUALITY_LABELS: Record<WaterQuality, string> = {
  good: '✅ Good',
  unknown: '❓ Unknown',
  poor: '⚠️ Poor',
};
