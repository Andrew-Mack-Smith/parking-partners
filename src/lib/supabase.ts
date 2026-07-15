import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import 'react-native-url-polyfill/auto';

const extra = Constants.expoConfig?.extra ?? {};
const supabaseUrl = extra.supabaseUrl as string | undefined;
const supabaseAnonKey = extra.supabaseAnonKey as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[supabase] Missing SUPABASE_URL / SUPABASE_ANON_KEY. Copy .env.example to .env and fill in ' +
      'your Supabase project credentials, then restart the dev server.',
  );
}

// Not using supabase-js's generic `Database` typing here — see
// `src/lib/database.types.ts` for the hand-written row types instead, applied
// at the call sites in `src/lib/*.ts`. Keeps the client simple to reason about
// without fighting supabase-js's generic schema inference.
export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '', {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
