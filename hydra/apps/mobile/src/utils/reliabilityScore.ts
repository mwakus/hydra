// apps/mobile/src/utils/reliabilityScore.ts
//
// Score de fiabilite (0-100) d'un point d'eau, calcule a partir de son historique
// d'activite. Pure fonction utilitaire — aucune dependance a Supabase/React, pour
// pouvoir etre reutilisee ailleurs (export CSV, tri de liste, web, etc.) et testee
// facilement avec des donnees synthetiques.
//
// ============================================================================
// ADAPTATION AU SCHEMA REEL (important) :
// Depuis la migration 004_add_still_here_confirmation.sql (appliquee au projet
// live le 2026-09-14), l'enum `report_reason` inclut 'still_here' — une
// confirmation positive ("toujours la"), stockee dans la MEME table `reports`
// que les signalements negatifs (gone/poor_quality/wrong_location/other). Cette
// fonction reste volontairement agnostique du schema : elle prend deux listes
// deja separees, `reports` (negatifs) et `confirmations` (positifs), chacune
// sous la forme `{ created_at: string }` — c'est son propre contrat interne, PAS
// un nom de colonne Supabase. C'est a l'appelant de trier les reports bruts par
// `reason` et de mapper leur colonne `reported_at` vers ce `created_at` avant
// l'appel (voir WaterPointSheet.tsx). La formule elle-meme n'a jamais eu besoin
// de changer : le parametre `confirmations` existait deja, il recevait juste
// toujours un tableau vide avant que 'still_here' existe.
//
// Pour le critere "ratio de signalements negatifs", quand aucune confirmation
// recente n'est fournie (points sans encore de "still_here"), la fonction
// retombe sur une degradation par nombre de signalements plutot qu'un ratio
// strict qui punirait 100% des le premier — voir scoreSignalements() plus bas.
// ============================================================================

export type ReliabilityLabel = 'Fiable' | 'À vérifier' | 'Douteux, à vérifier sur place'

export interface ReliabilityResult {
  score: number   // 0-100
  label: ReliabilityLabel
  color: string   // couleur hex du badge, alignee sur la palette deja utilisee dans l'app
  breakdown: {
    confirmations: number     // points obtenus sur 35
    freshness: number         // points obtenus sur 40
    negativeReports: number   // points obtenus sur 25
  }
}

// Forme minimale requise : n'importe quelle liste d'evenements horodates, sous
// la forme `{ created_at }` — c'est le contrat interne de ce module, decouple
// du nom reel de la colonne sur `reports` (qui est `reported_at`, voir plus
// haut). L'appelant fait le mapping.
export interface ReliabilityEvent {
  created_at: string   // ISO 8601
}

export interface ReliabilityInput {
  createdAt: string                  // water_points.created_at
  updatedAt: string                  // water_points.updated_at
  reports: ReliabilityEvent[]        // signalements NEGATIFS de ce point (reason != 'still_here', deja filtres par l'appelant)
  confirmations?: ReliabilityEvent[] // confirmations 'still_here' de ce point — vide par defaut, voir note de schema
  now?: Date                         // injectable pour les tests, sinon new Date()
}

// ── Poids et seuils (ajustables ici sans toucher a la logique) ──────────────
const POIDS_CONFIRMATIONS = 35
const POIDS_FRAICHEUR = 40
const POIDS_SIGNALEMENTS = 25

const CONFIRMATIONS_PLAFOND = 20         // 20 confirmations recentes = score max sur ce critere
const CONFIRMATIONS_FENETRE_JOURS = 365  // au-dela, une confirmation ne compte plus comme "recente"

const FRAICHEUR_DEGRADATION_JOURS = 180  // degradation complete apres 180 jours sans activite

const SIGNALEMENTS_FENETRE_JOURS = 180
// Sans confirmations pour ponderer un vrai ratio, on degrade par nombre de
// signalements recents. Aligne sur le seuil de desactivation automatique de la
// migration 002 (3 signalements = is_active mis a false en base).
const SIGNALEMENTS_SEUIL_SANS_CONFIRMATION = 3

const SEUIL_FIABLE = 75
const SEUIL_A_VERIFIER = 45

const COULEUR_FIABLE = '#22c55e'      // vert — deja utilise pour quality "good" (HomeScreen)
const COULEUR_A_VERIFIER = '#f59e0b'  // orange — deja utilise pour quality "unknown"
const COULEUR_DOUTEUX = '#ef4444'     // rouge — deja utilise pour quality "poor"

function joursDepuis(dateIso: string, now: Date): number {
  const ms = now.getTime() - new Date(dateIso).getTime()
  return ms / (1000 * 60 * 60 * 24)
}

// ── Critere 1 (35%) : volume de confirmations recentes, plafonne ────────────
function scoreConfirmations(confirmations: ReliabilityEvent[], now: Date): number {
  const recentes = confirmations.filter((c) => joursDepuis(c.created_at, now) <= CONFIRMATIONS_FENETRE_JOURS)
  return (Math.min(recentes.length, CONFIRMATIONS_PLAFOND) / CONFIRMATIONS_PLAFOND) * POIDS_CONFIRMATIONS
}

// ── Critere 2 (40%) : fraicheur — degrade lineairement jusqu'a 0 a 180 jours ─
function scoreFraicheur(
  createdAt: string,
  updatedAt: string,
  reports: ReliabilityEvent[],
  confirmations: ReliabilityEvent[],
  now: Date
): number {
  const toutesLesDates = [
    createdAt,
    updatedAt,
    ...reports.map((r) => r.created_at),
    ...confirmations.map((c) => c.created_at),
  ]
  const derniereActivite = toutesLesDates.reduce((plusRecente, d) =>
    new Date(d).getTime() > new Date(plusRecente).getTime() ? d : plusRecente
  )
  const jours = Math.max(0, joursDepuis(derniereActivite, now))
  const ratio = Math.max(0, 1 - jours / FRAICHEUR_DEGRADATION_JOURS)
  return ratio * POIDS_FRAICHEUR
}

// ── Critere 3 (25%) : signalements negatifs recents, ponderes par les
// confirmations quand elles existent (voir note de schema en tete de fichier) ─
function scoreSignalements(reports: ReliabilityEvent[], confirmations: ReliabilityEvent[], now: Date): number {
  const negatifsRecents = reports.filter((r) => joursDepuis(r.created_at, now) <= SIGNALEMENTS_FENETRE_JOURS).length
  const confirmationsRecentes = confirmations.filter(
    (c) => joursDepuis(c.created_at, now) <= SIGNALEMENTS_FENETRE_JOURS
  ).length

  if (negatifsRecents === 0) {
    return POIDS_SIGNALEMENTS
  }

  if (confirmationsRecentes === 0) {
    return Math.max(0, 1 - negatifsRecents / SIGNALEMENTS_SEUIL_SANS_CONFIRMATION) * POIDS_SIGNALEMENTS
  }

  const ratio = negatifsRecents / (negatifsRecents + confirmationsRecentes)
  return (1 - ratio) * POIDS_SIGNALEMENTS
}

function labelEtCouleur(score: number): { label: ReliabilityLabel; color: string } {
  if (score >= SEUIL_FIABLE) return { label: 'Fiable', color: COULEUR_FIABLE }
  if (score >= SEUIL_A_VERIFIER) return { label: 'À vérifier', color: COULEUR_A_VERIFIER }
  return { label: 'Douteux, à vérifier sur place', color: COULEUR_DOUTEUX }
}

export function computeReliability(input: ReliabilityInput): ReliabilityResult {
  const now = input.now ?? new Date()
  const confirmations = input.confirmations ?? []

  const confirmationsScore = scoreConfirmations(confirmations, now)
  const fraicheurScore = scoreFraicheur(input.createdAt, input.updatedAt, input.reports, confirmations, now)
  const signalementsScore = scoreSignalements(input.reports, confirmations, now)

  const total = Math.max(0, Math.min(100, Math.round(confirmationsScore + fraicheurScore + signalementsScore)))
  const { label, color } = labelEtCouleur(total)

  return {
    score: total,
    label,
    color,
    breakdown: {
      confirmations: Math.round(confirmationsScore),
      freshness: Math.round(fraicheurScore),
      negativeReports: Math.round(signalementsScore),
    },
  }
}
