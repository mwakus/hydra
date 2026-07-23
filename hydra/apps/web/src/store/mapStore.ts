// apps/web/src/store/mapStore.ts
import { create } from 'zustand'
import type { Coordinates, WaterPoint } from '../../../../packages/shared/types'

interface MapStore {
  showAddModal: boolean
  newPointCoords: Coordinates | null
  selectedPoint: WaterPoint | null
  userPosition: Coordinates | null
  setShowAddModal: (v: boolean) => void
  setNewPointCoords: (coords: Coordinates | null) => void
  setSelectedPoint: (point: WaterPoint | null) => void
  setUserPosition: (coords: Coordinates | null) => void
}

export const useMapStore = create<MapStore>((set) => ({
  showAddModal: false,
  newPointCoords: null,
  selectedPoint: null,
  userPosition: null,
  setShowAddModal: (v) => set({ showAddModal: v }),
  setNewPointCoords: (coords) => set({ newPointCoords: coords }),
  setSelectedPoint: (point) => set({ selectedPoint: point }),
  setUserPosition: (coords) => set({ userPosition: coords }),
}))