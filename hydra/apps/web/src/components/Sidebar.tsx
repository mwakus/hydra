// apps/web/src/components/Sidebar.tsx
import { useQuery } from '@tanstack/react-query'
import { fetchWaterPoints } from '../services/waterPoints'

export default function Sidebar() {
  const { data: points = [], isLoading } = useQuery({
    queryKey: ['water_points'],
    queryFn: fetchWaterPoints,
  })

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
