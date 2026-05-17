import { galleryBucket, getSupabase } from '@/lib/supabase/client';
import type { GalleryItem } from '@/types/database';

export type GalleryAsset = GalleryItem & {
  signedUrl: string | null;
};

export async function listGalleryAssets(tripId: string) {
  const { data, error } = await getSupabase()
    .from('gallery_items')
    .select('*')
    .eq('trip_id', tripId)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  const signedUrls = await Promise.all(
    data.map(async (item) => {
      const { data: urlData, error: urlError } = await getSupabase()
        .storage
        .from(galleryBucket)
        .createSignedUrl(item.storage_path, 60 * 60);

      if (urlError) {
        return null;
      }

      return urlData.signedUrl;
    }),
  );

  return data.map((item, index) => ({
    ...item,
    signedUrl: signedUrls[index],
  })) as GalleryAsset[];
}

export async function uploadTripImage(input: {
  tripId: string;
  uploaderId: string;
  uri: string;
  caption?: string;
  mimeType?: string;
}) {
  const response = await fetch(input.uri);
  const file = await response.arrayBuffer();
  const extension = input.mimeType?.split('/')[1] ?? 'jpg';
  const storagePath = `trip/${input.tripId}/${Date.now()}.${extension}`;

  const { error: uploadError } = await getSupabase()
    .storage
    .from(galleryBucket)
    .upload(storagePath, file, {
      contentType: input.mimeType ?? 'image/jpeg',
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { error } = await getSupabase().from('gallery_items').insert({
    trip_id: input.tripId,
    uploader_id: input.uploaderId,
    storage_path: storagePath,
    caption: input.caption || null,
    mime_type: input.mimeType ?? 'image/jpeg',
  });

  if (error) {
    throw error;
  }
}
