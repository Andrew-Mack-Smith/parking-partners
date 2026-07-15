import { supabase } from '@/lib/supabase';
import type { Location } from '@/lib/database.types';

export async function fetchLocations(): Promise<Location[]> {
  const { data, error } = await supabase.from('locations').select('*').order('name', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Location[];
}
