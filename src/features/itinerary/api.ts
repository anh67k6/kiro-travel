import { getSupabase } from '@/lib/supabase/client';

export async function listItineraryItems(tripId: string) {
  const { data, error } = await getSupabase()
    .from('itinerary_items')
    .select('*')
    .eq('trip_id', tripId)
    .order('starts_at', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}

export async function createItineraryItem(input: {
  tripId: string;
  title: string;
  notes?: string;
  location?: string;
  startsAt?: string;
}) {
  const { error } = await getSupabase().from('itinerary_items').insert({
    trip_id: input.tripId,
    title: input.title,
    notes: input.notes || null,
    location: input.location || null,
    starts_at: input.startsAt || null,
  });

  if (error) {
    throw error;
  }
}
