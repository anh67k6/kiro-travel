import { getSupabase } from '@/lib/supabase/client';
import type { Expense, ExpenseParticipant } from '@/types/database';

export type ExpenseWithParticipants = Expense & {
  participants: ExpenseParticipant[];
};

export async function listExpenseLedger(tripId: string) {
  const { data: expenses, error: expenseError } = await getSupabase()
    .from('expenses')
    .select('*')
    .eq('trip_id', tripId)
    .order('paid_at', { ascending: false });

  if (expenseError) {
    throw expenseError;
  }

  const expenseIds = expenses.map((expense) => expense.id);

  if (!expenseIds.length) {
    return [] as ExpenseWithParticipants[];
  }

  const { data: participants, error: participantError } = await getSupabase()
    .from('expense_participants')
    .select('*')
    .in('expense_id', expenseIds);

  if (participantError) {
    throw participantError;
  }

  return expenses.map((expense) => ({
    ...expense,
    participants: participants.filter((participant) => participant.expense_id === expense.id),
  }));
}

export async function createExpense(input: {
  tripId: string;
  payerMemberId: string;
  title: string;
  notes?: string;
  amount: number;
  currency: string;
  paidAt?: string;
  participants: {
    memberId: string;
    shareAmount: number;
  }[];
}) {
  const { data: expense, error: expenseError } = await getSupabase()
    .from('expenses')
    .insert({
      trip_id: input.tripId,
      payer_member_id: input.payerMemberId,
      title: input.title,
      notes: input.notes || null,
      amount: input.amount,
      currency: input.currency,
      paid_at: input.paidAt || new Date().toISOString(),
    })
    .select('*')
    .single();

  if (expenseError) {
    throw expenseError;
  }

  const { error: participantError } = await getSupabase()
    .from('expense_participants')
    .insert(
      input.participants.map((participant) => ({
        expense_id: expense.id,
        member_id: participant.memberId,
        share_amount: participant.shareAmount,
      })),
    );

  if (participantError) {
    throw participantError;
  }

  return expense;
}
