import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthenticatedScreen } from '@/components/authenticated-screen';
import { PrimaryButton } from '@/components/primary-button';
import { SectionCard } from '@/components/section-card';
import { TextField } from '@/components/text-field';
import { createExpense, listExpenseLedger } from '@/features/expenses/api';
import { getTripById, getTripMembers } from '@/features/trips/api';
import { simplifyDebts, splitEvenly } from '@/lib/expenses/simplifyDebts';

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function ExpensesScreen() {
  const queryClient = useQueryClient();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [amount, setAmount] = useState('');
  const [payerMemberId, setPayerMemberId] = useState<string | undefined>();
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);

  const tripQuery = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => getTripById(tripId),
  });

  const membersQuery = useQuery({
    queryKey: ['trip-members', tripId],
    queryFn: () => getTripMembers(tripId),
  });

  const expensesQuery = useQuery({
    queryKey: ['expenses', tripId],
    queryFn: () => listExpenseLedger(tripId),
  });

  useEffect(() => {
    if (!membersQuery.data?.length) {
      return;
    }

    setPayerMemberId((current) => current ?? membersQuery.data?.[0]?.id);
    setSelectedMemberIds((current) =>
      current.length ? current : membersQuery.data.map((member) => member.id),
    );
  }, [membersQuery.data]);

  const createExpenseMutation = useMutation({
    mutationFn: () => {
      const parsedAmount = Number(amount.replace(/,/g, '.'));

      if (!parsedAmount || parsedAmount <= 0) {
        throw new Error('Số tiền phải lớn hơn 0.');
      }

      if (!payerMemberId) {
        throw new Error('Chọn người thanh toán.');
      }

      if (!selectedMemberIds.length) {
        throw new Error('Chọn ít nhất một người cùng trả.');
      }

      return createExpense({
        tripId,
        payerMemberId,
        title: title.trim(),
        notes: notes.trim(),
        amount: parsedAmount,
        currency: tripQuery.data?.currency ?? 'VND',
        participants: splitEvenly(parsedAmount, selectedMemberIds),
      });
    },
    onSuccess: async () => {
      setTitle('');
      setNotes('');
      setAmount('');
      await queryClient.invalidateQueries({ queryKey: ['expenses', tripId] });
    },
    onError: (error) => {
      Alert.alert('Không tạo được khoản chi', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    },
  });

  const settlements = useMemo(
    () =>
      simplifyDebts(
        (expensesQuery.data ?? []).map((expense) => ({
          payerMemberId: expense.payer_member_id,
          amount: expense.amount,
          participants: expense.participants.map((participant) => ({
            member_id: participant.member_id,
            share_amount: participant.share_amount,
          })),
        })),
      ),
    [expensesQuery.data],
  );

  const memberNameById = useMemo(
    () =>
      new Map(
        (membersQuery.data ?? []).map((member) => [
          member.id,
          member.profile?.full_name || member.profile?.email || member.display_name || 'Unnamed',
        ]),
      ),
    [membersQuery.data],
  );

  return (
    <AuthenticatedScreen
      title="Expenses"
      subtitle="Track who paid, who shared, and let the app soften the final debt picture for the group."
    >
      <SectionCard
        description="Start with one payment and the people included in that split."
        eyebrow="Ledger"
        title="Add an expense"
        variant="light"
      >
        <TextField label="Mô tả" placeholder="Tiền villa đêm 1" value={title} onChangeText={setTitle} variant="light" />
        <TextField label="Ghi chú" placeholder="Đã chuyển khoản trước" value={notes} onChangeText={setNotes} variant="light" />
        <TextField label="Số tiền" placeholder="1500000" keyboardType="numeric" value={amount} onChangeText={setAmount} variant="light" />

        <View style={styles.selectorGroup}>
          <Text style={styles.selectorLabel}>Ai thanh toán?</Text>
          <View style={styles.chipWrap}>
            {membersQuery.data?.map((member) => {
              const selected = payerMemberId === member.id;
              return (
                <Pressable
                  key={member.id}
                  onPress={() => setPayerMemberId(member.id)}
                  style={[styles.chip, selected ? styles.chipSelected : null]}
                >
                  <Text style={[styles.chipLabel, selected ? styles.chipLabelSelected : null]}>
                    {member.profile?.full_name || member.profile?.email || member.display_name || 'Unnamed'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.selectorGroup}>
          <Text style={styles.selectorLabel}>Khoản này chia cho ai?</Text>
          <View style={styles.chipWrap}>
            {membersQuery.data?.map((member) => {
              const selected = selectedMemberIds.includes(member.id);
              return (
                <Pressable
                  key={member.id}
                  onPress={() =>
                    setSelectedMemberIds((current) =>
                      current.includes(member.id)
                        ? current.filter((memberId) => memberId !== member.id)
                        : [...current, member.id],
                    )
                  }
                  style={[styles.chip, selected ? styles.chipSelected : null]}
                >
                  <Text style={[styles.chipLabel, selected ? styles.chipLabelSelected : null]}>
                    {member.profile?.full_name || member.profile?.email || member.display_name || 'Unnamed'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <PrimaryButton
          label="Lưu khoản chi"
          loading={createExpenseMutation.isPending}
          disabled={!title.trim() || !amount.trim()}
          onPress={() => createExpenseMutation.mutate()}
        />
      </SectionCard>

      <SectionCard
        description="Every payment stays visible so the group can validate the ledger together."
        eyebrow="History"
        title="Recorded expenses"
        variant="light"
      >
        {expensesQuery.data?.length ? (
          expensesQuery.data.map((expense) => (
            <View key={expense.id} style={styles.expenseCard}>
              <View style={styles.expenseHeader}>
                <Text style={styles.expenseTitle}>{expense.title}</Text>
                <Text style={styles.expenseAmount}>{formatCurrency(expense.amount, expense.currency)}</Text>
              </View>
              <Text style={styles.expenseMeta}>
                Trả bởi: {memberNameById.get(expense.payer_member_id) || expense.payer_member_id}
              </Text>
              <Text style={styles.expenseMeta}>
                Chia cho: {expense.participants
                  .map((participant) => memberNameById.get(participant.member_id) || participant.member_id)
                  .join(', ')}
              </Text>
              {expense.notes ? <Text style={styles.expenseMeta}>{expense.notes}</Text> : null}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{expensesQuery.isLoading ? 'Đang tải expenses...' : 'No expense yet'}</Text>
            <Text style={styles.emptyText}>Khoản chi đầu tiên sẽ mở sổ chung để cả nhóm theo dõi minh bạch hơn.</Text>
          </View>
        )}
      </SectionCard>

      <SectionCard
        description="A simplified settlement view helps the group close the trip cleanly."
        eyebrow="Settlement"
        title="Simplified debts"
        variant="light"
      >
        {settlements.length ? (
          settlements.map((settlement) => (
            <View key={`${settlement.fromMemberId}-${settlement.toMemberId}`} style={styles.settlementRow}>
              <Text style={styles.settlementText}>
                {memberNameById.get(settlement.fromMemberId) || settlement.fromMemberId} → {memberNameById.get(settlement.toMemberId) || settlement.toMemberId}
              </Text>
              <Text style={styles.settlementAmount}>
                {formatCurrency(settlement.amount, tripQuery.data?.currency ?? 'VND')}
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No settlement yet</Text>
            <Text style={styles.emptyText}>Khi có đủ khoản chi, app sẽ gợi ý ai cần chuyển cho ai bao nhiêu.</Text>
          </View>
        )}
      </SectionCard>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  selectorGroup: {
    gap: 8,
  },
  selectorLabel: {
    color: '#415146',
    fontSize: 14,
    fontWeight: '700',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#f1f4ed',
    borderColor: '#d8dfd3',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: '#8fb59a',
    borderColor: '#8fb59a',
  },
  chipLabel: {
    color: '#54665a',
    fontSize: 12,
    fontWeight: '600',
  },
  chipLabelSelected: {
    color: '#ffffff',
    fontWeight: '700',
  },
  expenseCard: {
    backgroundColor: '#f8f8f3',
    borderColor: '#dfe5d8',
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  expenseHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  expenseTitle: {
    color: '#1f2a24',
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  expenseAmount: {
    color: '#6f9b7d',
    fontWeight: '700',
  },
  expenseMeta: {
    color: '#6f7c74',
    fontSize: 13,
    lineHeight: 20,
  },
  settlementRow: {
    alignItems: 'center',
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
  },
  settlementText: {
    color: '#314037',
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  settlementAmount: {
    color: '#6f9b7d',
    fontWeight: '700',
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