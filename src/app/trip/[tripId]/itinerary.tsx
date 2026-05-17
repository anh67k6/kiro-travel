import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthenticatedScreen } from '@/components/authenticated-screen';
import { PrimaryButton } from '@/components/primary-button';
import { SectionCard } from '@/components/section-card';
import { TextField } from '@/components/text-field';
import { createItineraryItem, listItineraryItems } from '@/features/itinerary/api';

export default function ItineraryScreen() {
  const queryClient = useQueryClient();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [notes, setNotes] = useState('');

  const itineraryQuery = useQuery({
    queryKey: ['itinerary', tripId],
    queryFn: () => listItineraryItems(tripId),
  });

  const createItemMutation = useMutation({
    mutationFn: () =>
      createItineraryItem({
        tripId,
        title: title.trim(),
        location: location.trim(),
        startsAt: startsAt.trim(),
        notes: notes.trim(),
      }),
    onSuccess: async () => {
      setTitle('');
      setLocation('');
      setStartsAt('');
      setNotes('');
      await queryClient.invalidateQueries({ queryKey: ['itinerary', tripId] });
    },
    onError: (error) => {
      Alert.alert('Không tạo được lịch trình', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    },
  });

  return (
    <AuthenticatedScreen
      title="Itinerary"
      subtitle="Give the group one soft timeline so everyone knows the shape of the day."
    >
      <SectionCard
        description="Capture only the essentials first: what, where, and when."
        eyebrow="Schedule"
        title="Add an activity"
        variant="light"
      >
        <TextField label="Tiêu đề" placeholder="Check-in homestay" value={title} onChangeText={setTitle} variant="light" />
        <TextField label="Địa điểm" placeholder="Khu Hoà Bình" value={location} onChangeText={setLocation} variant="light" />
        <TextField label="Thời gian" placeholder="2026-06-01T14:00:00Z" value={startsAt} onChangeText={setStartsAt} variant="light" />
        <TextField label="Ghi chú" placeholder="Nhận phòng trước 15h" value={notes} onChangeText={setNotes} variant="light" />
        <PrimaryButton
          label="Thêm activity"
          loading={createItemMutation.isPending}
          disabled={!title.trim()}
          onPress={() => createItemMutation.mutate()}
        />
      </SectionCard>

      <SectionCard
        description="Activities appear in a calm vertical order for quick scanning."
        eyebrow="Timeline"
        title="Shared schedule"
        variant="light"
      >
        {itineraryQuery.data?.length ? (
          itineraryQuery.data.map((item) => (
            <SectionCard key={item.id} variant="light">
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>{item.starts_at || 'Chưa có thời gian'}</Text>
              <Text style={styles.meta}>{item.location || 'Chưa có địa điểm'}</Text>
              {item.notes ? <Text style={styles.meta}>{item.notes}</Text> : null}
            </SectionCard>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{itineraryQuery.isLoading ? 'Đang tải itinerary...' : 'No activity yet'}</Text>
            <Text style={styles.emptyText}>Timeline đầu tiên sẽ giúp cả nhóm nhìn cùng một bức tranh chung.</Text>
          </View>
        )}
      </SectionCard>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: '#1f2a24',
    fontSize: 15,
    fontWeight: '700',
  },
  meta: {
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