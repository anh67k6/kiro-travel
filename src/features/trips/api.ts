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

  const userIds = members.map((member) => member.user_id);

  if (!userIds.length) {
    return [] as TripMemberWithProfile[];
  }

  const { data: profiles, error: profileError } = await getSupabase()
    .from('profiles')
    .select('*')
    .in('id', userIds);

  if (profileError) {
    throw profileError;
  }

  return members.map((member) => ({
    ...member,
    profile: profiles.find((profile) => profile.id === member.user_id) ?? null,
  }));
}

export async function addTripMemberByEmail(tripId: string, email: string) {
  const normalizedEmail = email.trim().toLowerCase();

  const { data: profile, error: profileError } = await getSupabase()
    .from('profiles')
    .select('*')
    .eq('email', normalizedEmail)
    .single();

  if (profileError) {
    throw profileError;
  }

  const { error } = await getSupabase().from('trip_members').insert({
    trip_id: tripId,
    user_id: profile.id,
    role: 'member',
  });

  if (error) {
    throw error;
  }

  return profile;
}
