// apps/web/src/components/Sidebar.tsx
import { useQuery } from '@tanstack/react-query'
import { fetchWaterPoints } from '../services/waterPoints'
import { useMapStore } from '../store/mapStore'

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export default function Sidebar() {
  const { data: points = [], isLoading } = useQuery({
    queryKey: ['water_points'],
    queryFn: fetchWaterPoints,
  })
  const { userPosition } = useMapStore()

  let nearest: { name: string; distance: number } | null = null
  if (userPosition && points.length > 0) {
    const withDistances = points.map((p) => ({
      name: p.name,
      distance: distanceKm(userPosition.latitude, userPosition.longitude, p.latitude, p.longitude),
    }))
    nearest = withDistances.sort((a, b) => a.distance - b.distance)[0]
  }

  return (
    <aside style={{
      width: 280, background: '#0f172a', color: '#fff',
      display: 'flex', flexDirection: 'column', padding: '20px 16px',
      overflowY: 'auto', zIndex: 10
    }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: -0.5 }}>
          💧 Hydra
        </h1>
        <p style={{ fontSize: 12, color: '#94a3b8', margin: '4px 0 0' }}>
          Global Drinking Water Map
        </p>
      </div>

      <div style={{ background: '#1e293b', borderRadius: 10, padding: 14, marginBottom: 16 }}>
        <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 4px' }}>Active water points</p>
        <p style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>
          {isLoading ? '...' : points.length}
        </p>
      </div>

      {nearest && (
        <div style={{ background: '#1e293b', borderRadius: 10, padding: 14, marginBottom: 16 }}>
          <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 4px' }}>Nearest water point</p>
          <p style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>{nearest.name}</p>
          <p style={{ fontSize: 13, color: '#60a5fa', margin: '4px 0 0', fontWeight: 600 }}>
            {nearest.distance < 1
              ? `${Math.round(nearest.distance * 1000)} m`
              : `${nearest.distance.toFixed(1)} km`}
          </p>
        </div>
      )}

      <div style={{ background: '#1e293b', borderRadius: 10, padding: 14 }}>
        <p style={{ fontSize: 13, fontWeight: 600, margin: '0 0 10px' }}>How to use</p>
        <ul style={{ fontSize: 12, color: '#94a3b8', paddingLeft: 16, margin: 0, lineHeight: 2 }}>
          <li>🗺️ Explore the map worldwide</li>
          <li>📍 Click any marker for details</li>
          <li>➕ Click the map to add a point</li>
          <li>🚩 Report outdated points</li>
        </ul>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 20 }}>
        <p style={{ fontSize: 11, color: '#475569', textAlign: 'center' }}>
          Open source · MIT License
        </p>
      </div>
    </aside>
  )
}