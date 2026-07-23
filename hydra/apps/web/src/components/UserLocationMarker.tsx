// apps/web/src/components/UserLocationMarker.tsx
// Live GPS marker that follows the user's position, Pokémon GO style.

import { useEffect, useRef, useState } from 'react'
import { Marker, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'

const userIcon = L.divIcon({
  className: '',
  html: `<div style="
    width: 18px; height: 18px; border-radius: 50%;
    background: #3b82f6; border: 3px solid white;
    box-shadow: 0 0 0 2px rgba(59,130,246,0.4), 0 2px 6px rgba(0,0,0,0.4);
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

interface UserLocationMarkerProps {
  following: boolean
  onLocationUpdate?: (lat: number, lng: number) => void
}

export default function UserLocationMarker({ following, onLocationUpdate }: UserLocationMarkerProps) {
  const map = useMap()
  const [position, setPosition] = useState<[number, number] | null>(null)
  const [accuracy, setAccuracy] = useState(0)
  const hasCenteredOnce = useRef(false)

  useEffect(() => {
    if (!navigator.geolocation) {
      alert('La géolocalisation n\'est pas disponible sur ce navigateur.')
      return
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords
        setPosition([latitude, longitude])
        setAccuracy(accuracy)
        onLocationUpdate?.(latitude, longitude)

        if (!hasCenteredOnce.current || following) {
          map.setView([latitude, longitude], following ? Math.max(map.getZoom(), 15) : map.getZoom())
          hasCenteredOnce.current = true
        }
      },
      (err) => {
        console.error('Erreur GPS:', err.message)
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [map, following, onLocationUpdate])

  if (!position) return null

  return (
    <>
      <Circle center={position} radius={accuracy} pathOptions={{ color: '#3b82f6', fillOpacity: 0.1, weight: 1 }} />
      <Marker position={position} icon={userIcon} />
    </>
  )
}