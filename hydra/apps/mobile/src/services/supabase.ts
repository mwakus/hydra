// apps/mobile/src/services/supabase.ts
import { createClient } from '@supabase/supabase-js'
import Constants from 'expo-constants'

const supabaseUrl: string = Constants.expoConfig?.extra?.supabaseUrl ?? ''
const supabaseAnonKey: string = Constants.expoConfig?.extra?.supabaseAnonKey ?? ''

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('❌ Missing Supabase config. Check app.json extra fields.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
