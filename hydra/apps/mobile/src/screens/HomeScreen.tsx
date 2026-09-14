// apps/mobile/src/screens/HomeScreen.tsx
import { useEffect, useState, useRef } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator
} from 'react-native'
import MapView, { Marker, Region } from 'react-native-maps'
import * as Location from 'expo-location'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchWaterPoints, subscribeToWaterPoints, syncPendingQueue } from '../services/waterPoints'
import type { WaterPoint } from '../../../../packages/shared/types'
import WaterPointSheet from '../components/WaterPointSheet'
import AddPointSheet from '../components/AddPointSheet'

export default function HomeScreen() {
  const queryClient = useQueryClient()
  const mapRef = useRef<MapView>(null)
  const [selectedPoint, setSelectedPoint] = useState<WaterPoint | null>(null)
  const [addCoords, setAddCoords] = useState<{ latitude: number; longitude: number } | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [mapType, setMapType] = useState<'standard' | 'hybrid'>('standard')

  const { data: waterPoints = [], isLoading } = useQuery({
    queryKey: ['water_points'],
    queryFn: fetchWaterPoints,
  })

  useEffect(() => {
    ;(async () => {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location is needed to show nearby water points.')
        return
      }
      const loc = await Location.getCurrentPositionAsync({})
      mapRef.current?.animateToRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      })
    })()
  }, [])

  useEffect(() => {
    syncPendingQueue()
    const channel = subscribeToWaterPoints(
      (p) => queryClient.setQueryData<WaterPoint[]>(['water_points'], (old = []) => [p, ...old]),
      (p) => queryClient.setQueryData<WaterPoint[]>(['water_points'], (old = []) =>
        old.map((x) => (x.id === p.id ? p : x))),
      (id) => queryClient.setQueryData<WaterPoint[]>(['water_points'], (old = []) =>
        old.filter((x) => x.id !== id))
    )
    return () => { channel.unsubscribe() }
  }, [queryClient])

  function handleMapLongPress(e: any) {
    const { latitude, longitude } = e.nativeEvent.coordinate
    setAddCoords({ latitude, longitude })
    setShowAdd(true)
  }

  return (
    <View style={styles.container}>
      {isLoading && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      )}

      <MapView
        ref={mapRef}
        style={styles.map}
        mapType={mapType}
        initialRegion={{ latitude: 20, longitude: 0, latitudeDelta: 60, longitudeDelta: 60 }}
        onLongPress={handleMapLongPress}
        showsUserLocation
        showsMyLocationButton
      >
        {waterPoints.map((point) => (
          <Marker
            key={point.id}
            coordinate={{ latitude: point.latitude, longitude: point.longitude }}
            title={point.name}
            pinColor={point.quality === 'good' ? '#22c55e' : point.quality === 'poor' ? '#ef4444' : '#f59e0b'}
            onPress={() => setSelectedPoint(point)}
          />
        ))}
      </MapView>

      <TouchableOpacity
        style={styles.satelliteButton}
        onPress={() => setMapType((t) => (t === 'standard' ? 'hybrid' : 'standard'))}
      >
        <Text style={styles.satelliteButtonText}>
          {mapType === 'standard' ? '🛰️ Satellite' : '🗺️ Carte'}
        </Text>
      </TouchableOpacity>

      <View style={styles.hint}>
        <Text style={styles.hintText}>💡 Long press to add a water point</Text>
      </View>

      {selectedPoint && (
        <WaterPointSheet point={selectedPoint} onClose={() => setSelectedPoint(null)} />
      )}

      {showAdd && addCoords && (
        <AddPointSheet
          coords={addCoords}
          onClose={() => { setShowAdd(false); setAddCoords(null) }}
          onAdded={() => queryClient.invalidateQueries({ queryKey: ['water_points'] })}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  loader: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)', zIndex: 10,
  },
  satelliteButton: {
    position: 'absolute', top: 60, right: 16,
    backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 20,
  },
  satelliteButtonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  hint: {
    position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center',
  },
  hintText: {
    backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff',
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, fontSize: 13,
  },
})