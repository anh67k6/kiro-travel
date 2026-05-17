import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthenticatedScreen } from '@/components/authenticated-screen';
import { PrimaryButton } from '@/components/primary-button';
import { SectionCard } from '@/components/section-card';
import { TextField } from '@/components/text-field';
import { addTripMemberByEmail, getTripMembers } from '@/features/trips/api';

export default function MembersScreen() {
  const queryClient = useQueryClient();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const [email, setEmail] = useState('');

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
      Alert.alert('Không thêm được thành viên', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    },
  });

  return (
    <AuthenticatedScreen
      title="Members"
      subtitle="Add teammates manually by account email so everyone stays inside the same private trip space."
    >
      <SectionCard
        description="Use the exact email your teammate used when registering."
        eyebrow="Invite"
        title="Add a member"
        variant="light"
      >
        <TextField
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          label="Email tài khoản"
          onChangeText={setEmail}
          placeholder="teammate@example.com"
          value={email}
          variant="light"
        />
        <PrimaryButton
          label="Thêm vào trip"
          loading={addMemberMutation.isPending}
          disabled={!email.trim()}
          onPress={() => addMemberMutation.mutate()}
        />
      </SectionCard>

      <SectionCard
        description="Everyone who can see shared photos, schedules, and expenses appears here."
        eyebrow="Roster"
        title="Current members"
        variant="light"
      >
        {membersQuery.data?.length ? (
          membersQuery.data.map((member) => (
            <View key={member.user_id} style={styles.memberRow}>
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.profile?.full_name || member.profile?.email || member.user_id}</Text>
                <Text style={styles.memberEmail}>{member.profile?.email || 'Chưa có email trong profile'}</Text>
              </View>
              <Text style={styles.role}>{member.role}</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{membersQuery.isLoading ? 'Đang tải thành viên...' : 'No member yet'}</Text>
            <Text style={styles.emptyText}>Sau khi có tài khoản, từng người có thể được thêm vào trip từ đây.</Text>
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