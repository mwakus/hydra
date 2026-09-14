// apps/web/src/components/AddPointModal.tsx
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMapStore } from '../store/mapStore'
import { addWaterPoint, uploadWaterPointPhoto } from '../services/waterPoints'
import type { NewWaterPoint, WaterType, WaterQuality } from '../../../../packages/shared/types'
import { WATER_TYPE_LABELS, WATER_QUALITY_LABELS } from '../../../../packages/shared/types'

export default function AddPointModal() {
  const { newPointCoords, setShowAddModal, setNewPointCoords } = useMapStore()
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [type, setType] = useState<WaterType>('fountain')
  const [quality, setQuality] = useState<WaterQuality>('unknown')
  const [description, setDescription] = useState('')
  const [isSeasonal, setIsSeasonal] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: async () => {
      let photo_url: string | undefined
      if (photoFile) {
        photo_url = await uploadWaterPointPhoto(photoFile)
      }
      const point: NewWaterPoint = {
        name: name.trim(),
        type,
        quality,
        description: description.trim() || undefined,
        photo_url,
        latitude: newPointCoords!.latitude,
        longitude: newPointCoords!.longitude,
        is_seasonal: isSeasonal,
      }
      return addWaterPoint(point)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['water_points'] })
      handleClose()
    },
  })

  function handleClose() {
    setShowAddModal(false)
    setNewPointCoords(null)
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setPhotoFile(file)
    setPhotoPreview(file ? URL.createObjectURL(file) : null)
  }

  function handleSubmit() {
    if (!name.trim() || !newPointCoords) return
    mutation.mutate()
  }

  if (!newPointCoords) return null

  const overlayStyle: React.CSSProperties = {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000
  }
  const modalStyle: React.CSSProperties = {
    background: '#fff', borderRadius: 12, padding: 24, width: 360, maxWidth: '90vw'
  }
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '8px 10px', borderRadius: 6,
    border: '1px solid #d1d5db', fontSize: 14, boxSizing: 'border-box'
  }
  const labelStyle: React.CSSProperties = { fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 4 }

  return (
    <div style={overlayStyle} onClick={handleClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ margin: '0 0 16px', fontSize: 18 }}>💧 Add Water Point</h2>

        <p style={{ fontSize: 12, color: '#888', margin: '0 0 14px' }}>
          📍 {newPointCoords.latitude.toFixed(5)}, {newPointCoords.longitude.toFixed(5)}
        </p>

        <div style={{ marginBottom: 12 }}>
          <label style={labelStyle}>Photo (optional)</label>
          <label
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: 100, borderRadius: 8, border: '1px dashed #d1d5db',
              background: photoPreview ? 'none' : '#f9fafb', cursor: 'pointer', overflow: 'hidden',
            }}
          >
            {photoPreview
              ? <img src={photoPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ fontSize: 13, color: '#6b7280' }}>📷 Add a photo</span>}
            <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
          </label>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={labelStyle}>Name *</label>
          <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Village Fountain" />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={labelStyle}>Type</label>
          <select style={inputStyle} value={type} onChange={(e) => setType(e.target.value as WaterType)}>
            {(Object.entries(WATER_TYPE_LABELS) as [WaterType, string][]).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={labelStyle}>Quality</label>
          <select style={inputStyle} value={quality} onChange={(e) => setQuality(e.target.value as WaterQuality)}>
            {(Object.entries(WATER_QUALITY_LABELS) as [WaterQuality, string][]).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={labelStyle}>Description (optional)</label>
          <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: 60 }}
            value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Any useful info..." />
        </div>

        <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <input type="checkbox" checked={isSeasonal} onChange={(e) => setIsSeasonal(e.target.checked)} />
          Seasonal (not available year-round)
        </label>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleClose}
            style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1px solid #d1d5db', cursor: 'pointer', background: '#f9fafb' }}>
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={!name.trim() || mutation.isPending}
            style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: '#2563eb', color: '#fff', fontWeight: 600, opacity: (!name.trim() || mutation.isPending) ? 0.6 : 1 }}>
            {mutation.isPending ? 'Saving...' : 'Add Point'}
          </button>
        </div>

        {mutation.isError && <p style={{ color: 'red', fontSize: 13, marginTop: 10 }}>Error saving. Try again.</p>}
      </div>
    </div>
  )
}
