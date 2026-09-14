// apps/mobile/src/services/supabase.ts
import { createClient } from '@supabase/supabase-js'
import Constants from 'expo-constants'

const supabaseUrl: string = Constants.expoConfig?.extra?.supabaseUrl ?? ''
const supabaseAnonKey: string = Constants.expoConfig?.extra?.supabaseAnonKey ?? ''

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '❌ Missing Supabase config. Check apps/mobile/.env (EXPO_PUBLIC_SUPABASE_URL / ' +
    'EXPO_PUBLIC_SUPABASE_ANON_KEY) — see app.config.js for how it reaches app.json\'s "extra".'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
