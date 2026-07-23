// apps/web/src/components/MapView.tsx
// Interactive map — OpenStreetMap tiles, no API key required.
// Click anywhere on the map to add a new water point.

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { fetchWaterPoints, subscribeToWaterPoints } from '../services/waterPoints'
import { useMapStore } from '../store/mapStore'
import type { WaterPoint } from '../../../../packages/shared/types'
import WaterPointPopup from './WaterPointPopup'
import AddPointModal from './AddPointModal'
import UserLocationMarker from './UserLocationMarker'

// Fix Leaflet icon broken by Vite bundling
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function MapClickHandler() {
  const { setNewPointCoords, setShowAddModal } = useMapStore()
  useMapEvents({
    click(e) {
      setNewPointCoords({ latitude: e.latlng.lat, longitude: e.latlng.lng })
      setShowAddModal(true)
    },
  })
  return null
}

export default function MapView() {
  const queryClient = useQueryClient()
  const { data: waterPoints = [] } = useQuery({
    queryKey: ['water_points'],
    queryFn: fetchWaterPoints,
  })
 
  const [following, setFollowing] = useState(false)
const { showAddModal, setUserPosition } = useMapStore()
  useEffect(() => {
    const channel = subscribeToWaterPoints(
      (point) => queryClient.setQueryData<WaterPoint[]>(['water_points'], (old = []) => [point, ...old]),
      (updated) => queryClient.setQueryData<WaterPoint[]>(['water_points'], (old = []) =>
        old.map((p) => (p.id === updated.id ? updated : p))),
      (id) => queryClient.setQueryData<WaterPoint[]>(['water_points'], (old = []) =>
        old.filter((p) => p.id !== id))
    )
    return () => { channel.unsubscribe() }
  }, [queryClient])

  return (
    <>
      <MapContainer
        center={[20, 0]}
        zoom={3}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler />
        <UserLocationMarker
  following={following}
  onLocationUpdate={(lat, lng) => setUserPosition({ latitude: lat, longitude: lng })}
/>
        {waterPoints.map((point) => (
          <Marker key={point.id} position={[point.latitude, point.longitude]}>
            <Popup>
              <WaterPointPopup point={point} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <button
        onClick={() => setFollowing((f) => !f)}
        style={{
          position: 'absolute', top: 16, right: 16, zIndex: 1000,
          background: following ? '#3b82f6' : 'rgba(0,0,0,0.7)', color: '#fff',
          border: 'none', padding: '10px 16px', borderRadius: 24, fontSize: 13,
          fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
        }}
      >
        {following ? '📍 Suivi activé' : '📍 Suivre ma position'}
      </button>

      <div style={{
        position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
        zIndex: 1000, background: 'rgba(0,0,0,0.7)', color: '#fff',
        padding: '8px 16px', borderRadius: 20, fontSize: 13, pointerEvents: 'none'
      }}>
        💡 Click anywhere on the map to add a water point
      </div>

      {showAddModal && <AddPointModal />}
    </>
  )
}