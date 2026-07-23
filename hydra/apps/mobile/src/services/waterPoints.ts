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
import type { WaterPoint, NewWaterPoint, NewReport } from '../../../../packages/shared/types'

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

// Report a point
export async function reportWaterPoint(report: NewReport): Promise<void> {
  const { error } = await supabase.from('reports').insert([report])
  if (error) throw error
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
