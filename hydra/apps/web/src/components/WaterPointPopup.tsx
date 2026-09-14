// apps/web/src/components/WaterPointPopup.tsx
import { useState } from 'react'
import type { WaterPoint, ReportType } from '../../../../packages/shared/types'
import { WATER_TYPE_LABELS, WATER_QUALITY_LABELS } from '../../../../packages/shared/types'
import { reportWaterPoint } from '../services/waterPoints'

interface Props {
  point: WaterPoint
}

export default function WaterPointPopup({ point }: Props) {
  const [reported, setReported] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleReport(reason: ReportType) {
    setLoading(true)
    try {
      await reportWaterPoint({ water_point_id: point.id, reason })
      setReported(true)
    } catch (e) {
      alert('Error reporting point. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minWidth: 200 }}>
      {point.photo_url && (
        <img
          src={point.photo_url}
          alt={point.name}
          style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6, marginBottom: 8 }}
        />
      )}
      <h3 style={{ margin: '0 0 6px', fontWeight: 700 }}>{point.name}</h3>
      <p style={{ margin: '2px 0', fontSize: 13 }}>{WATER_TYPE_LABELS[point.type]}</p>
      <p style={{ margin: '2px 0', fontSize: 13 }}>{WATER_QUALITY_LABELS[point.quality]}</p>
      {point.is_seasonal && <p style={{ margin: '2px 0', fontSize: 12, color: '#f59e0b' }}>⚠️ Seasonal</p>}
      {point.description && <p style={{ margin: '6px 0 0', fontSize: 12, color: '#555' }}>{point.description}</p>}

      <hr style={{ margin: '10px 0' }} />

      {reported ? (
        <p style={{ color: 'green', fontSize: 13 }}>✅ Reported. Thank you!</p>
      ) : (
        <div>
          <p style={{ fontSize: 12, color: '#888', marginBottom: 6 }}>Report this point:</p>
          {(['gone', 'poor_quality', 'wrong_location'] as ReportType[]).map((reason) => (
            <button
              key={reason}
              disabled={loading}
              onClick={() => handleReport(reason)}
              style={{
                display: 'block', width: '100%', marginBottom: 4,
                padding: '4px 8px', fontSize: 12, cursor: 'pointer',
                background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 4
              }}
            >
              {reason === 'gone' ? '❌ No longer here' :
               reason === 'poor_quality' ? '⚠️ Poor quality' : '📍 Wrong location'}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
