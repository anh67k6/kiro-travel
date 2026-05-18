import { getSupabase } from '@/lib/supabase/client';
import type { Profile, Trip, TripMember } from '@/types/database';

export type TripMemberWithProfile = TripMember & {
  profile: Profile | null;
};

export async function getTripsForUser(userId: string) {
  const { data: memberships, error: membershipError } = await getSupabase()
    .from('trip_members')
    .select('trip_id')
    .eq('user_id', userId);

  if (membershipError) {
    throw membershipError;
  }

  const tripIds = memberships.map((membership) => membership.trip_id);

  if (!tripIds.length) {
    return [] as Trip[];
  }

  const { data: trips, error } = await getSupabase()
    .from('trips')
    .select('*')
    .in('id', tripIds)
    .order('starts_at', { ascending: true, nullsFirst: false });

  if (error) {
    throw error;
  }

  return trips;
}

export async function getTripById(tripId: string) {
  const { data, error } = await getSupabase()
    .from('trips')
    .select('*')
    .eq('id', tripId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function createTrip(input: {
  ownerId: string;
  name: string;
  destination?: string;
  startsAt?: string;
  endsAt?: string;
  currency: string;
}) {
  const { data, error } = await getSupabase()
    .from('trips')
    .insert({
      owner_id: input.ownerId,
      name: input.name,
      destination: input.destination ?? null,
      starts_at: input.startsAt || null,
      ends_at: input.endsAt || null,
      currency: input.currency,
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getTripMembers(tripId: string) {
  const { data: members, error: memberError } = await getSupabase()
    .from('trip_members')
    .select('*')
    .eq('trip_id', tripId)
    .order('created_at', { ascending: true });

  if (memberError) {
    throw memberError;
  }

  const userIds = members
    .map((member) => member.user_id)
    .filter((userId): userId is string => Boolean(userId));

  const profiles = userIds.length
    ? await getSupabase().from('profiles').select('*').in('id', userIds)
    : { data: [] as Profile[], error: null };

  if (profiles.error) {
    throw profiles.error;
  }

  return members.map((member) => ({
    ...member,
    profile: member.user_id
      ? profiles.data.find((profile) => profile.id === member.user_id) ?? null
      : null,
  })) as TripMemberWithProfile[];
}

export async function addTripMemberByEmail(tripId: string, email: string) {
  const normalizedEmail = email.trim().toLowerCase();

  const { data: profile, error: profileError } = await getSupabase()
    .from('profiles')
    .select('*')
    .eq('email', normalizedEmail)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  if (!profile) {
    throw new Error('Email này chưa có tài khoản. Hãy dùng cách thêm bằng tên thường.');
  }

  const { error } = await getSupabase().from('trip_members').insert({
    trip_id: tripId,
    user_id: profile.id,
    role: 'member',
    display_name: profile.full_name ?? profile.email,
    added_by: null,
  });

  if (error) {
    throw error;
  }

  return profile;
}

export async function addTripGuestByName(input: {
  addedBy: string;
  tripId: string;
  displayName: string;
}) {
  const trimmedName = input.displayName.trim();

  if (!trimmedName) {
    throw new Error('Tên guest không được để trống.');
  }

  const { data, error } = await getSupabase()
    .from('trip_members')
    .insert({
      trip_id: input.tripId,
      user_id: null,
      role: 'guest',
      display_name: trimmedName,
      added_by: input.addedBy,
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}
