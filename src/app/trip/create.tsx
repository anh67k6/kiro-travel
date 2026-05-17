import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { AuthenticatedScreen } from '@/components/authenticated-screen';
import { PrimaryButton } from '@/components/primary-button';
import { SectionCard } from '@/components/section-card';
import { TextField } from '@/components/text-field';
import { useSession } from '@/features/auth/session-provider';
import { createTrip } from '@/features/trips/api';

export default function CreateTripScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { session } = useSession();
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [currency, setCurrency] = useState('VND');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');

  const createTripMutation = useMutation({
    mutationFn: () =>
      createTrip({
        ownerId: session!.user.id,
        name: name.trim(),
        destination: destination.trim(),
        currency: currency.trim().toUpperCase() || 'VND',
        startsAt: startsAt.trim(),
        endsAt: endsAt.trim(),
      }),
    onSuccess: async (trip) => {
      await queryClient.invalidateQueries({ queryKey: ['trips', session?.user.id] });
      router.replace({ pathname: '/trip/[tripId]', params: { tripId: trip.id } });
    },
    onError: (error) => {
      Alert.alert('Không tạo được chuyến đi', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    },
  });

  return (
    <AuthenticatedScreen
      title="Create trip"
      subtitle="Start a fresh group workspace, then invite people into the same shared plan."
      taskbarActiveKey="new"
    >
      <SectionCard
        description="This screen now owns creation, so the Home list can stay clean and focused on existing trips."
        eyebrow="New"
        title="Set up a new trip"
        variant="light"
      >
        <TextField label="Tên chuyến đi" placeholder="Đà Lạt tháng 6" value={name} onChangeText={setName} variant="light" />
        <TextField label="Điểm đến" placeholder="Đà Lạt" value={destination} onChangeText={setDestination} variant="light" />
        <TextField label="Tiền tệ" placeholder="VND" value={currency} onChangeText={setCurrency} variant="light" />
        <TextField label="Ngày bắt đầu" placeholder="2026-06-01" value={startsAt} onChangeText={setStartsAt} variant="light" />
        <TextField label="Ngày kết thúc" placeholder="2026-06-04" value={endsAt} onChangeText={setEndsAt} variant="light" />
        <PrimaryButton
          label="Tạo trip"
          loading={createTripMutation.isPending}
          disabled={!name.trim()}
          onPress={() => createTripMutation.mutate()}
        />
        <PrimaryButton label="Quay lại Home" onPress={() => router.back()} variant="secondary" />
      </SectionCard>
    </AuthenticatedScreen>
  );
}
