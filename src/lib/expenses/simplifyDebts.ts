import type { ExpenseParticipant } from '@/types/database';

export type ExpenseLedgerItem = {
  payerId: string;
  amount: number;
  participants: Pick<ExpenseParticipant, 'user_id' | 'share_amount'>[];
};

export type DebtSettlement = {
  fromUserId: string;
  toUserId: string;
  amount: number;
};

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function simplifyDebts(expenses: ExpenseLedgerItem[]) {
  const balances = new Map<string, number>();

  for (const expense of expenses) {
    balances.set(
      expense.payerId,
      roundMoney((balances.get(expense.payerId) ?? 0) + expense.amount),
    );

    for (const participant of expense.participants) {
      balances.set(
        participant.user_id,
        roundMoney((balances.get(participant.user_id) ?? 0) - participant.share_amount),
      );
    }
  }

  const debtors = [...balances.entries()]
    .filter(([, balance]) => balance < -0.009)
    .map(([userId, balance]) => ({ userId, balance: Math.abs(balance) }))
    .sort((left, right) => right.balance - left.balance || left.userId.localeCompare(right.userId));

  const creditors = [...balances.entries()]
    .filter(([, balance]) => balance > 0.009)
    .map(([userId, balance]) => ({ userId, balance }))
    .sort((left, right) => right.balance - left.balance || left.userId.localeCompare(right.userId));

  const settlements: DebtSettlement[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amount = roundMoney(Math.min(debtor.balance, creditor.balance));

    if (amount > 0) {
      settlements.push({
        fromUserId: debtor.userId,
        toUserId: creditor.userId,
        amount,
      });
    }

    debtor.balance = roundMoney(debtor.balance - amount);
    creditor.balance = roundMoney(creditor.balance - amount);

    if (debtor.balance <= 0.009) {
      debtorIndex += 1;
    }

    if (creditor.balance <= 0.009) {
      creditorIndex += 1;
    }
  }

  return settlements;
}

export function splitEvenly(totalAmount: number, userIds: string[]) {
  if (!userIds.length) {
    return [] as { userId: string; shareAmount: number }[];
  }

  const totalCents = Math.round(totalAmount * 100);
  const baseShare = Math.floor(totalCents / userIds.length);
  const remainder = totalCents % userIds.length;

  return userIds.map((userId, index) => ({
    userId,
    shareAmount: (baseShare + (index < remainder ? 1 : 0)) / 100,
  }));
}
