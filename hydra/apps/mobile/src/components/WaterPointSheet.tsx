// apps/mobile/src/components/WaterPointSheet.tsx
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Image } from 'react-native'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { WaterPoint, ReportType } from '../../../../packages/shared/types'
import { WATER_TYPE_LABELS, WATER_QUALITY_LABELS } from '../../../../packages/shared/types'
import { reportWaterPoint, fetchReportsForPoint } from '../services/waterPoints'
import { computeReliability } from '../utils/reliabilityScore'

interface Props {
  point: WaterPoint
  onClose: () => void
}

export default function WaterPointSheet({ point, onClose }: Props) {
  const queryClient = useQueryClient()

  // Tous les reports de ce point — melange de signalements negatifs et de
  // confirmations positives ('still_here'), voir le filtrage juste en dessous.
  const { data: reports = [] } = useQuery({
    queryKey: ['reports', point.id],
    queryFn: () => fetchReportsForPoint(point.id),
  })

  // computeReliability() attend deux listes deja separees, chacune avec un champ
  // `created_at` (son contrat interne, volontairement decouple du schema DB —
  // voir reliabilityScore.ts). La colonne reelle sur `reports` s'appelle
  // `reported_at`, pas `created_at` : on fait le mapping ici, au point de contact
  // avec la base, plutot que de polluer la fonction de score avec un nom de
  // colonne Supabase.
  const negativeReports = reports
    .filter((r) => r.reason !== 'still_here')
    .map((r) => ({ created_at: r.reported_at }))
  const confirmations = reports
    .filter((r) => r.reason === 'still_here')
    .map((r) => ({ created_at: r.reported_at }))

  const reliability = computeReliability({
    createdAt: point.created_at,
    updatedAt: point.updated_at,
    reports: negativeReports,
    confirmations,
  })

  async function handleReport(reason: ReportType) {
    try {
      await reportWaterPoint({ water_point_id: point.id, reason })
      Alert.alert('Reported', 'Thank you! This point will be reviewed.')
      onClose()
    } catch {
      Alert.alert('Error', 'Could not submit report. Please try again.')
    }
  }

  function confirmReport(reason: ReportType, label: string) {
    Alert.alert('Report Point', `Report this point as: ${label}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Report', style: 'destructive', onPress: () => handleReport(reason) },
    ])
  }

  // Pas de dialogue de confirmation ici (contrairement aux signalements negatifs,
  // volontairement plus "engageants") : c'est une action positive a faible enjeu.
  // Rafraichit la requete 'reports' pour que le badge se mette a jour tout de
  // suite, sans devoir fermer/rouvrir la fiche.
  async function handleConfirmStillHere() {
    try {
      await reportWaterPoint({ water_point_id: point.id, reason: 'still_here' })
      queryClient.invalidateQueries({ queryKey: ['reports', point.id] })
      Alert.alert('Thanks!', 'Confirmed this point is still here.')
    } catch {
      Alert.alert('Error', 'Could not confirm this point. Please try again.')
    }
  }

  return (
    <View style={styles.sheet}>
      <View style={styles.handle} />
      <ScrollView>
        {point.photo_url && (
          <Image source={{ uri: point.photo_url }} style={styles.photo} resizeMode="cover" />
        )}
        <Text style={styles.name}>{point.name}</Text>
        <Text style={styles.meta}>{WATER_TYPE_LABELS[point.type]}</Text>
        <Text style={styles.meta}>{WATER_QUALITY_LABELS[point.quality]}</Text>

        <View style={[styles.reliabilityBadge, { backgroundColor: reliability.color + '22', borderColor: reliability.color }]}>
          <Text style={[styles.reliabilityText, { color: reliability.color }]}>{reliability.label}</Text>
        </View>

        {point.is_seasonal && <Text style={styles.seasonal}>⚠️ Seasonal</Text>}
        {point.description && <Text style={styles.desc}>{point.description}</Text>}

        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmStillHere}>
          <Text style={styles.confirmText}>Toujours là ✓</Text>
        </TouchableOpacity>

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
  photo: { width: '100%', height: 160, borderRadius: 12, marginBottom: 12, backgroundColor: '#f1f5f9' },
  name: { fontSize: 20, fontWeight: '700', marginBottom: 6 },
  meta: { fontSize: 14, color: '#555', marginBottom: 2 },
  reliabilityBadge: {
    alignSelf: 'flex-start', borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 4, marginTop: 8,
  },
  reliabilityText: { fontSize: 12, fontWeight: '700' },
  seasonal: { fontSize: 13, color: '#f59e0b', marginTop: 4 },
  desc: { fontSize: 13, color: '#888', marginTop: 8 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: '#888', marginTop: 16, marginBottom: 8 },
  reportBtn: {
    backgroundColor: '#fee2e2', padding: 10, borderRadius: 8,
    marginBottom: 6, borderWidth: 1, borderColor: '#fca5a5',
  },
  reportText: { fontSize: 14, color: '#dc2626' },
  confirmBtn: {
    backgroundColor: '#dcfce7', padding: 10, borderRadius: 8,
    marginTop: 12, marginBottom: 6, borderWidth: 1, borderColor: '#86efac',
  },
  confirmText: { fontSize: 14, color: '#16a34a', fontWeight: '600' },
  closeBtn: {
    marginTop: 12, backgroundColor: '#f1f5f9', padding: 14,
    borderRadius: 10, alignItems: 'center',
  },
  closeText: { fontSize: 15, fontWeight: '600', color: '#334155' },
})
