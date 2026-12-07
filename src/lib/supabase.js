import { createClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabasePublicKey, supabaseUrl } from './supabaseConfig.js'

export { isSupabaseConfigured }

// Both the legacy anon key and the newer publishable key are public browser keys.
// Keep the app runnable before the project credentials are added locally.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublicKey)
  : null
