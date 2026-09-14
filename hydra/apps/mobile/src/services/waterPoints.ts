// apps/mobile/src/services/waterPoints.ts
import NetInfo from '@react-native-community/netinfo'
import { supabase } from './supabase'
import {
  getLocalWaterPoints,
  upsertLocalWaterPoint,
  deleteLocalWaterPoint,
  queuePendingSync,
  getPendingSync,
  removePendingSync,
} from './offlineDb'
import type { WaterPoint, NewWaterPoint, NewReport, Report } from '../../../../packages/shared/types'

const PHOTO_BUCKET = 'water-point-photos'

// Fetch water points — online: from Supabase, offline: from SQLite
export async function fetchWaterPoints(): Promise<WaterPoint[]> {
  const net = await NetInfo.fetch()
  if (!net.isConnected) {
    return getLocalWaterPoints()
  }

  const { data, error } = await supabase
    .from('water_points')
    .select('*')
    .eq('is_active', true)
  if (error) throw error

  // Update local cache
  for (const point of data as WaterPoint[]) {
    await upsertLocalWaterPoint(point)
  }

  return data as WaterPoint[]
}

// Add a point — online: direct, offline: queue
export async function addWaterPoint(point: NewWaterPoint): Promise<void> {
  const net = await NetInfo.fetch()
  if (!net.isConnected) {
    await queuePendingSync(point)
    return
  }

  const { error } = await supabase.from('water_points').insert([point])
  if (error) throw error
}

// Upload a photo taken/picked on device (local file URI from expo-image-picker)
// to the public "water-point-photos" bucket, and return its public URL to store
// on the water_points row. Requires network — call this before addWaterPoint(),
// not as part of the offline queue (offline photo upload is out of scope for now).
export async function uploadWaterPointPhoto(localUri: string): Promise<string> {
  const response = await fetch(localUri)
  const blob = await response.blob()
  const ext = localUri.split('.').pop()?.split('?')[0] || 'jpg'
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, blob, { contentType: blob.type || 'image/jpeg' })
  if (error) throw error

  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

// Report a point
export async function reportWaterPoint(report: NewReport): Promise<void> {
  const { error } = await supabase.from('reports').insert([report])
  if (error) throw error
}

// Fetch all reports for a single point (used by the reliability score, detail view)
export async function fetchReportsForPoint(waterPointId: string): Promise<Report[]> {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('water_point_id', waterPointId)
  if (error) throw error
  return data as Report[]
}

// Flush pending offline sync queue
export async function syncPendingQueue(): Promise<void> {
  const net = await NetInfo.fetch()
  if (!net.isConnected) return

  const pending = await getPendingSync()
  for (const item of pending) {
    try {
      const { error } = await supabase.from('water_points').insert([item.payload])
      if (!error) await removePendingSync(item.id)
    } catch {
      // Keep in queue, will retry next time
    }
  }
}

// Realtime subscription
export function subscribeToWaterPoints(
  onInsert: (p: WaterPoint) => void,
  onUpdate: (p: WaterPoint) => void,
  onDelete: (id: string) => void
) {
  return supabase
    .channel('water_points_mobile')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'water_points' },
      async (payload) => {
        const p = payload.new as WaterPoint
        await upsertLocalWaterPoint(p)
        onInsert(p)
      })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'water_points' },
      async (payload) => {
        const p = payload.new as WaterPoint
        await upsertLocalWaterPoint(p)
        onUpdate(p)
      })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'water_points' },
      async (payload) => {
        const id = (payload.old as WaterPoint).id
        await deleteLocalWaterPoint(id)
        onDelete(id)
      })
    .subscribe()
}
