// apps/mobile/src/components/AddPointSheet.tsx
import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator
} from 'react-native'
import type { WaterType, WaterQuality, NewWaterPoint } from '../../../../packages/shared/types'
import { WATER_TYPE_LABELS, WATER_QUALITY_LABELS } from '../../../../packages/shared/types'
import { addWaterPoint } from '../services/waterPoints'

interface Props {
  coords: { latitude: number; longitude: number }
  onClose: () => void
  onAdded: () => void
}

export default function AddPointSheet({ coords, onClose, onAdded }: Props) {
  const [name, setName] = useState('')
  const [type, setType] = useState<WaterType>('fountain')
  const [quality, setQuality] = useState<WaterQuality>('unknown')
  const [description, setDescription] = useState('')
  const [isSeasonal, setIsSeasonal] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter a name for this water point.')
      return
    }
    const point: NewWaterPoint = {
      name: name.trim(),
      type,
      quality,
      latitude: coords.latitude,
      longitude: coords.longitude,
      description: description.trim() || undefined,
      is_seasonal: isSeasonal,
    }
    setLoading(true)
    try {
      await addWaterPoint(point)
      onAdded()
      onClose()
    } catch {
      Alert.alert('Error', 'Could not save the water point. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.sheet}>
      <View style={styles.handle} />
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>💧 Add Water Point</Text>
        <Text style={styles.coords}>
          {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
        </Text>

        <Text style={styles.label}>Name *</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName}
          placeholder="e.g. Village Fountain" />

        <Text style={styles.label}>Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {(Object.entries(WATER_TYPE_LABELS) as [WaterType, string][]).map(([k, v]) => (
            <TouchableOpacity key={k}
              style={[styles.chip, type === k && styles.chipActive]}
              onPress={() => setType(k)}>
              <Text style={[styles.chipText, type === k && styles.chipTextActive]}>{v}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.label}>Quality</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {(Object.entries(WATER_QUALITY_LABELS) as [WaterQuality, string][]).map(([k, v]) => (
            <TouchableOpacity key={k}
              style={[styles.chip, quality === k && styles.chipActive]}
              onPress={() => setQuality(k)}>
              <Text style={[styles.chipText, quality === k && styles.chipTextActive]}>{v}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.label}>Description (optional)</Text>
        <TextInput style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
          value={description} onChangeText={setDescription}
          multiline placeholder="Any useful info..." />

        <TouchableOpacity
          style={[styles.chip, isSeasonal && styles.chipActive, { marginBottom: 20 }]}
          onPress={() => setIsSeasonal(!isSeasonal)}>
          <Text style={[styles.chipText, isSeasonal && styles.chipTextActive]}>
            {isSeasonal ? '✅ Seasonal' : '🔘 Seasonal?'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={onClose}>
          <Text style={styles.btnCancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnSubmit]} onPress={handleSubmit} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.btnSubmitText}>Add Point</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, maxHeight: '75%', shadowColor: '#000', shadowOpacity: 0.15,
    shadowRadius: 20, elevation: 10,
  },
  handle: { width: 40, height: 4, backgroundColor: '#d1d5db', borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  coords: { fontSize: 12, color: '#94a3b8', marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, color: '#374151' },
  input: {
    borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8,
    padding: 10, fontSize: 14, marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: '#d1d5db', marginRight: 8, backgroundColor: '#f9fafb',
  },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { fontSize: 13, color: '#374151' },
  chipTextActive: { color: '#fff' },
  btn: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center' },
  btnCancel: { backgroundColor: '#f1f5f9' },
  btnCancelText: { fontWeight: '600', color: '#334155', fontSize: 15 },
  btnSubmit: { backgroundColor: '#2563eb' },
  btnSubmitText: { fontWeight: '600', color: '#fff', fontSize: 15 },
})
