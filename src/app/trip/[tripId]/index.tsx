import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthenticatedScreen } from '@/components/authenticated-screen';
import { SectionCard } from '@/components/section-card';
import { getTripById, getTripMembers } from '@/features/trips/api';

const links = [
  {
    href: '/trip/[tripId]/members',
    label: 'Members',
    eyebrow: 'Team',
    description: 'Invite manually and keep roles visible for the whole group.',
  },
  {
    href: '/trip/[tripId]/gallery',
    label: 'Gallery',
    eyebrow: 'Album',
    description: 'Save shared trip photos into one private group album.',
  },
  {
    href: '/trip/[tripId]/todos',
    label: 'To-do',
    eyebrow: 'Prep',
    description: 'Assign preparation tasks before departure.',
  },
  {
    href: '/trip/[tripId]/itinerary',
    label: 'Itinerary',
    eyebrow: 'Flow',
    description: 'Keep one soft timeline that everyone can follow.',
  },
  {
    href: '/trip/[tripId]/expenses',
    label: 'Expenses',
    eyebrow: 'Money',
    description: 'Track payments and simplify debts at the end.',
  },
] as const;

export default function TripOverviewScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();

  const tripQuery = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => getTripById(tripId),
  });

  const membersQuery = useQuery({
    queryKey: ['trip-members', tripId],
    queryFn: () => getTripMembers(tripId),
  });

  return (
    <AuthenticatedScreen
      title={tripQuery.data?.name ?? 'Trip'}
      subtitle={tripQuery.data?.destination ?? 'A shared space for plans, roles, photos, and money during the trip.'}
    >
      <SectionCard
        description="A quick snapshot before the group moves into details."
        eyebrow="Overview"
        title="Trip snapshot"
        variant="light"
      >
        <View style={styles.metricGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Currency</Text>
            <Text style={styles.metricValue}>{tripQuery.data?.currency ?? '—'}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Members</Text>
            <Text style={styles.metricValue}>{membersQuery.data?.length ?? 0}</Text>
          </View>
          <View style={[styles.metricCard, styles.metricCardWide]}>
            <Text style={styles.metricLabel}>Date range</Text>
            <Text style={styles.metricValue}>
              {tripQuery.data?.starts_at || 'TBD'} → {tripQuery.data?.ends_at || 'TBD'}
            </Text>
          </View>
        </View>
      </SectionCard>

      <SectionCard
        description="Choose the next place you want to update together."
        eyebrow="Workspace"
        title="Modules"
        variant="light"
      >
        {links.map((item) => (
          <Pressable
            key={item.label}
            onPress={() => router.push({ pathname: item.href, params: { tripId } })}
            style={({ pressed }) => [styles.moduleCard, pressed ? styles.moduleCardPressed : null]}
          >
            <View style={styles.moduleHeader}>
              <View style={styles.moduleBadge}>
                <Text style={styles.moduleBadgeText}>{item.eyebrow}</Text>
              </View>
              <Text style={styles.moduleArrow}>→</Text>
            </View>
            <Text style={styles.moduleLabel}>{item.label}</Text>
            <Text style={styles.moduleDescription}>{item.description}</Text>
          </Pressable>
        ))}
      </SectionCard>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 20,
    borderWidth: 1,
    flexGrow: 1,
    gap: 6,
    minWidth: 130,
    padding: 16,
  },
  metricCardWide: {
    width: '100%',
  },
  metricLabel: {
    color: '#8b998f',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  metricValue: {
    color: '#1f2a24',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  moduleCard: {
    backgroundColor: '#f8f8f3',
    borderColor: '#dfe5d8',
    borderRadius: 22,
    borderWidth: 1,
    gap: 8,
    marginBottom: 10,
    padding: 16,
    shadowColor: '#7f9f88',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  moduleCardPressed: {
    opacity: 0.9,
    transform: [{ translateY: 1 }],
  },
  moduleHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moduleBadge: {
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  moduleBadgeText: {
    color: '#6f9b7d',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  moduleArrow: {
    color: '#8f9b93',
    fontSize: 18,
    fontWeight: '700',
  },
  moduleLabel: {
    color: '#1f2a24',
    fontSize: 17,
    fontWeight: '700',
  },
  moduleDescription: {
    color: '#6f7c74',
    fontSize: 13,
    lineHeight: 20,
  },
});
