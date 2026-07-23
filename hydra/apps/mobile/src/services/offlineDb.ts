// apps/mobile/src/services/offlineDb.ts
// Local SQLite database for offline water point access.
// Syncs with Supabase when online.

import * as SQLite from 'expo-sqlite'
import type { WaterPoint, NewWaterPoint } from '../../../../packages/shared/types'

const db = SQLite.openDatabaseSync('hydra.db')

// Initialize tables on first launch
export async function initDb(): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS water_points (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      quality TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      description TEXT,
      is_seasonal INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      added_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pending_sync (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `)
}

// Get all active water points from local cache
export async function getLocalWaterPoints(): Promise<WaterPoint[]> {
  const rows = await db.getAllAsync<WaterPoint>(
    'SELECT * FROM water_points WHERE is_active = 1'
  )
  return rows
}

// Upsert a water point into local cache
export async function upsertLocalWaterPoint(point: WaterPoint): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO water_points
      (id, name, type, quality, latitude, longitude, description, is_seasonal, is_active, added_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      point.id, point.name, point.type, point.quality,
      point.latitude, point.longitude, point.description ?? null,
      point.is_seasonal ? 1 : 0, point.is_active ? 1 : 0,
      point.added_by ?? null, point.created_at, point.updated_at
    ]
  )
}

// Delete a water point from local cache
export async function deleteLocalWaterPoint(id: string): Promise<void> {
  await db.runAsync('DELETE FROM water_points WHERE id = ?', [id])
}

// Queue a new point for sync when offline
export async function queuePendingSync(point: NewWaterPoint): Promise<void> {
  const tempId = `pending_${Date.now()}`
  await db.runAsync(
    'INSERT INTO pending_sync (id, payload, created_at) VALUES (?, ?, ?)',
    [tempId, JSON.stringify(point), new Date().toISOString()]
  )
}

// Get all pending items to sync
export async function getPendingSync(): Promise<{ id: string; payload: NewWaterPoint }[]> {
  const rows = await db.getAllAsync<{ id: string; payload: string }>(
    'SELECT id, payload FROM pending_sync'
  )
  return rows.map((r) => ({ id: r.id, payload: JSON.parse(r.payload) as NewWaterPoint }))
}

// Remove a synced item from the queue
export async function removePendingSync(id: string): Promise<void> {
  await db.runAsync('DELETE FROM pending_sync WHERE id = ?', [id])
}
