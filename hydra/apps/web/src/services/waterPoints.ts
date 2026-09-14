// apps/web/src/services/waterPoints.ts
import { supabase } from './supabase'
import type { WaterPoint, NewWaterPoint, NewReport } from '../../../../packages/shared/types'

const PHOTO_BUCKET = 'water-point-photos'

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

// Upload a photo (browser File, e.g. from an <input type="file">) to the public
// "water-point-photos" bucket and return its public URL to store on the point.
export async function uploadWaterPointPhoto(file: File): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg'
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, file, { contentType: file.type || 'image/jpeg' })
  if (error) throw error

  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path)
  return data.publicUrl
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
