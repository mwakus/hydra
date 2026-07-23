// apps/mobile/src/components/WaterPointSheet.tsx
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native'
import type { WaterPoint, ReportReason } from '../../../../packages/shared/types'
import { WATER_TYPE_LABELS, WATER_QUALITY_LABELS } from '../../../../packages/shared/types'
import { reportWaterPoint } from '../services/waterPoints'

interface Props {
  point: WaterPoint
  onClose: () => void
}

export default function WaterPointSheet({ point, onClose }: Props) {
  async function handleReport(reason: ReportReason) {
    try {
      await reportWaterPoint({ water_point_id: point.id, reason })
      Alert.alert('Reported', 'Thank you! This point will be reviewed.')
      onClose()
    } catch {
      Alert.alert('Error', 'Could not submit report. Please try again.')
    }
  }

  function confirmReport(reason: ReportReason, label: string) {
    Alert.alert('Report Point', `Report this point as: ${label}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Report', style: 'destructive', onPress: () => handleReport(reason) },
    ])
  }

  return (
    <View style={styles.sheet}>
      <View style={styles.handle} />
      <ScrollView>
        <Text style={styles.name}>{point.name}</Text>
        <Text style={styles.meta}>{WATER_TYPE_LABELS[point.type]}</Text>
        <Text style={styles.meta}>{WATER_QUALITY_LABELS[point.quality]}</Text>
        {point.is_seasonal && <Text style={styles.seasonal}>⚠️ Seasonal</Text>}
        {point.description && <Text style={styles.desc}>{point.description}</Text>}

        <Text style={styles.sectionTitle}>Report this point</Text>
        <TouchableOpacity style={styles.reportBtn} onPress={() => confirmReport('gone', 'No longer here')}>
          <Text style={styles.reportText}>❌ No longer here</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.reportBtn} onPress={() => confirmReport('poor_quality', 'Poor quality')}>
          <Text style={styles.reportText}>⚠️ Poor quality</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.reportBtn} onPress={() => confirmReport('wrong_location', 'Wrong location')}>
          <Text style={styles.reportText}>📍 Wrong location</Text>
        </TouchableOpacity>
      </ScrollView>

      <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
        <Text style={styles.closeText}>Close</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, maxHeight: '60%', shadowColor: '#000', shadowOpacity: 0.15,
    shadowRadius: 20, elevation: 10,
  },
  handle: {
    width: 40, height: 4, backgroundColor: '#d1d5db',
    borderRadius: 2, alignSelf: 'center', marginBottom: 16,
  },
  name: { fontSize: 20, fontWeight: '700', marginBottom: 6 },
  meta: { fontSize: 14, color: '#555', marginBottom: 2 },
  seasonal: { fontSize: 13, color: '#f59e0b', marginTop: 4 },
  desc: { fontSize: 13, color: '#888', marginTop: 8 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: '#888', marginTop: 16, marginBottom: 8 },
  reportBtn: {
    backgroundColor: '#fee2e2', padding: 10, borderRadius: 8,
    marginBottom: 6, borderWidth: 1, borderColor: '#fca5a5',
  },
  reportText: { fontSize: 14, color: '#dc2626' },
  closeBtn: {
    marginTop: 12, backgroundColor: '#f1f5f9', padding: 14,
    borderRadius: 10, alignItems: 'center',
  },
  closeText: { fontSize: 15, fontWeight: '600', color: '#334155' },
})
