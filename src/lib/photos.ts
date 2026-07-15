import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system/legacy';

import { supabase } from '@/lib/supabase';

const BUCKET = 'ticket-photos';

/**
 * Uploads a local photo URI (from expo-image-picker or expo-camera) to
 * Supabase Storage and returns its public URL.
 */
export async function uploadTicketPhoto(localUri: string, ticketNumber: string): Promise<string> {
  const base64 = await FileSystem.readAsStringAsync(localUri, { encoding: 'base64' });
  const extension = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const path = `${ticketNumber}/${Date.now()}.${extension}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, decode(base64), {
    contentType: `image/${extension === 'jpg' ? 'jpeg' : extension}`,
    upsert: false,
  });

  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
