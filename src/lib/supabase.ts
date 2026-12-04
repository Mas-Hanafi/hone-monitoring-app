import { createClient } from '@supabase/supabase-js'
import { createDemoSupabase } from './demoSupabase'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const demoFlag = import.meta.env.VITE_DEMO_MODE === 'true'

export const isDemoMode = demoFlag && (!url || !key)

if (!isDemoMode && (!url || !key)) {
  throw new Error('VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY belum diisi (lihat .env.example)')
}

export const supabase = isDemoMode ? createDemoSupabase() : createClient(url!, key!)
