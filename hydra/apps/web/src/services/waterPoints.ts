// apps/web/src/services/waterPoints.ts
import { supabase } from './supabase'
import type { WaterPoint, NewWaterPoint, NewReport } from '../../../../packages/shared/types'

export async function fetchWaterPoints(): Promise<WaterPoint[]> {
  const { data, error } = await supabase
    .from('water_points')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as WaterPoint[]
}

export async function addWaterPoint(point: NewWaterPoint): Promise<WaterPoint> {
  const { data, error } = await supabase
    .from('water_points')
    .insert([point])
    .select()
    .single()
  if (error) throw error
  return data as WaterPoint
}

export async function reportWaterPoint(report: NewReport): Promise<void> {
  const { error } = await supabase.from('reports').insert([report])
  if (error) throw error
}

export function subscribeToWaterPoints(
  onInsert: (p: WaterPoint) => void,
  onUpdate: (p: WaterPoint) => void,
  onDelete: (id: string) => void
) {
  return supabase
    .channel('water_points_realtime')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'water_points' },
      (payload) => onInsert(payload.new as WaterPoint))
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'water_points' },
      (payload) => onUpdate(payload.new as WaterPoint))
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'water_points' },
      (payload) => onDelete((payload.old as WaterPoint).id))
    .subscribe()
}
