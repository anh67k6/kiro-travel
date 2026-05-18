import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthenticatedScreen } from '@/components/authenticated-screen';
import { SectionCard } from '@/components/section-card';
import { useSession } from '@/features/auth/session-provider';
import { getTripsForUser } from '@/features/trips/api';

export default function TripsScreen() {
  const router = useRouter();
  const { session } = useSession();

  const tripsQuery = useQuery({
    queryKey: ['trips', session?.user.id],
    queryFn: () => getTripsForUser(session!.user.id),
    enabled: Boolean(session?.user.id),
  });

  return (
    <AuthenticatedScreen
      title="Home"
      subtitle="Your shared trips live here now. Use the New button in the floating taskbar whenever you want to create another one."
      taskbarActiveKey="home"
    >
      <SectionCard
        description="Open an existing trip to continue planning, gallery sharing, member management, or expense tracking."
        eyebrow="Your workspace"
        title="Current trips"
        variant="light"
      >
        {tripsQuery.data?.length ? (
          tripsQuery.data.map((trip) => (
            <Pressable
              key={trip.id}
              onPress={() => router.push({ pathname: '/trip/[tripId]', params: { tripId: trip.id } })}
              style={({ pressed }) => [styles.tripCard, pressed ? styles.tripCardPressed : null]}
            >
              <View style={styles.tripHeader}>
                <Text style={styles.tripName}>{trip.name}</Text>
                <Text style={styles.tripCurrency}>{trip.currency}</Text>
              </View>
              <Text style={styles.tripMeta}>{trip.destination || 'Chưa có điểm đến cụ thể'}</Text>
              <Text style={styles.tripMeta}>
                {trip.starts_at || 'Chưa có ngày bắt đầu'} · {trip.ends_at || 'Chưa có ngày kết thúc'}
              </Text>
            </Pressable>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{tripsQuery.isLoading ? 'Đang tải trips...' : 'No trip yet'}</Text>
            <Text style={styles.emptyText}>Nhấn New ở taskbar để tạo chuyến đi đầu tiên cho cả nhóm.</Text>
          </View>
        )}
      </SectionCard>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  tripCard: {
    backgroundColor: '#f8f8f3',
    borderColor: '#dfe5d8',
    borderRadius: 22,
    borderWidth: 1,
    gap: 7,
    padding: 16,
  },
  tripCardPressed: {
    opacity: 0.88,
  },
  tripHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  tripName: {
    color: '#1f2a24',
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
  },
  tripCurrency: {
    color: '#6f9b7d',
    fontWeight: '700',
  },
  tripMeta: {
    color: '#6f7c74',
    fontSize: 13,
    lineHeight: 20,
  },
  emptyState: {
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  emptyTitle: {
    color: '#314037',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: '#617168',
    fontSize: 14,
    lineHeight: 21,
  },
});
