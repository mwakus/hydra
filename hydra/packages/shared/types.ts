// packages/shared/types.ts
// Shared TypeScript types used by both web and mobile apps.

export type WaterType = 'fountain' | 'well' | 'tap' | 'river' | 'other';
export type WaterQuality = 'good' | 'unknown' | 'poor';
export type ReportReason = 'gone' | 'poor_quality' | 'wrong_location' | 'other';

export interface WaterPoint {
  id: string;
  name: string;
  type: WaterType;
  quality: WaterQuality;
  latitude: number;
  longitude: number;
  description?: string;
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
  is_seasonal?: boolean;
}

export interface Report {
  id: string;
  water_point_id: string;
  reason: ReportReason;
  comment?: string;
  reported_at: string;
}

export interface NewReport {
  water_point_id: string;
  reason: ReportReason;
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
