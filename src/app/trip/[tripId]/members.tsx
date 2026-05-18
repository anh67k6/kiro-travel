import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthenticatedScreen } from '@/components/authenticated-screen';
import { PrimaryButton } from '@/components/primary-button';
import { SectionCard } from '@/components/section-card';
import { TextField } from '@/components/text-field';
import {
  addTripGuestByName,
  addTripMemberByEmail,
  getTripMembers,
} from '@/features/trips/api';
import { useSession } from '@/features/auth/session-provider';

export default function MembersScreen() {
  const queryClient = useQueryClient();
  const { session } = useSession();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const [email, setEmail] = useState('');
  const [guestName, setGuestName] = useState('');

  const membersQuery = useQuery({
    queryKey: ['trip-members', tripId],
    queryFn: () => getTripMembers(tripId),
  });

  const addMemberMutation = useMutation({
    mutationFn: () => addTripMemberByEmail(tripId, email),
    onSuccess: async () => {
      setEmail('');
      await queryClient.invalidateQueries({ queryKey: ['trip-members', tripId] });
    },
    onError: (error) => {
      Alert.alert(
        'Không thêm được thành viên',
        error instanceof Error ? error.message : 'Vui lòng thử lại.',
      );
    },
  });

  const addGuestMutation = useMutation({
    mutationFn: () =>
      addTripGuestByName({
        addedBy: session!.user.id,
        tripId,
        displayName: guestName,
      }),
    onSuccess: async () => {
      setGuestName('');
      await queryClient.invalidateQueries({ queryKey: ['trip-members', tripId] });
    },
    onError: (error) => {
      Alert.alert(
        'Không thêm được guest',
        error instanceof Error ? error.message : 'Vui lòng thử lại.',
      );
    },
  });

  return (
    <AuthenticatedScreen
      title="Members"
      subtitle="Add real account members by email, or keep a plain-name guest list for people who have not joined the app yet."
    >
      <SectionCard
        description="Use the exact email your teammate used when registering in the system."
        eyebrow="Account member"
        title="Add by email"
        variant="light"
      >
        <TextField
          autoCapitalize="none"
          autoCorrect={false}
          hint="Nếu email chưa tồn tại trong hệ thống, hãy dùng phần thêm bằng tên bên dưới."
          keyboardType="email-address"
          label="Email tài khoản"
          onChangeText={setEmail}
          placeholder="teammate@example.com"
          value={email}
          variant="light"
        />
        <PrimaryButton
          label="Thêm account member"
          loading={addMemberMutation.isPending}
          disabled={!email.trim()}
          onPress={() => addMemberMutation.mutate()}
        />
      </SectionCard>

      <SectionCard
        description="For people who are not on the app yet, keep a lightweight placeholder in the roster by name only."
        eyebrow="Guest"
        title="Add by name"
        variant="light"
      >
        <TextField
          autoCorrect={false}
          hint="Guest chỉ là placeholder trong roster, chưa có quyền truy cập app."
          label="Tên thường"
          onChangeText={setGuestName}
          placeholder="Linh, Nam, Hương..."
          value={guestName}
          variant="light"
        />
        <PrimaryButton
          label="Thêm guest"
          loading={addGuestMutation.isPending}
          disabled={!guestName.trim()}
          onPress={() => addGuestMutation.mutate()}
          variant="secondary"
        />
      </SectionCard>

      <SectionCard
        description="This roster uses one unified members table, but only account-backed members can access trip data."
        eyebrow="Roster"
        title="Current people"
        variant="light"
      >
        {membersQuery.data?.length ? (
          membersQuery.data.map((member) => {
            const isGuest = member.role === 'guest' || member.user_id === null;
            const displayName =
              member.profile?.full_name || member.profile?.email || member.display_name || 'Unnamed';

            return (
              <View key={member.id} style={isGuest ? styles.guestRow : styles.memberRow}>
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{displayName}</Text>
                  <Text style={styles.memberEmail}>
                    {member.profile?.email || (isGuest ? 'Chưa có account trong hệ thống' : 'Chưa có email trong profile')}
                  </Text>
                </View>
                <Text style={isGuest ? styles.guestRole : styles.role}>{member.role}</Text>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              {membersQuery.isLoading ? 'Đang tải thành viên...' : 'No member yet'}
            </Text>
            <Text style={styles.emptyText}>
              Bạn có thể thêm cả account member lẫn guest placeholder từ đây.
            </Text>
          </View>
        )}
      </SectionCard>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  memberRow: {
    alignItems: 'center',
    backgroundColor: '#f8f8f3',
    borderColor: '#dfe5d8',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
  },
  guestRow: {
    alignItems: 'center',
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
  },
  memberInfo: {
    flex: 1,
    gap: 5,
  },
  memberName: {
    color: '#1f2a24',
    fontSize: 15,
    fontWeight: '700',
  },
  memberEmail: {
    color: '#6f7c74',
    fontSize: 13,
    lineHeight: 19,
  },
  role: {
    color: '#6f9b7d',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  guestRole: {
    color: '#8b998f',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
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
