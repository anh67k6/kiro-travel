import type { ExpenseParticipant } from '@/types/database';

export type ExpenseLedgerItem = {
  payerMemberId: string;
  amount: number;
  participants: Pick<ExpenseParticipant, 'member_id' | 'share_amount'>[];
};

export type DebtSettlement = {
  fromMemberId: string;
  toMemberId: string;
  amount: number;
};

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function simplifyDebts(expenses: ExpenseLedgerItem[]) {
  const balances = new Map<string, number>();

  for (const expense of expenses) {
    balances.set(
      expense.payerMemberId,
      roundMoney((balances.get(expense.payerMemberId) ?? 0) + expense.amount),
    );

    for (const participant of expense.participants) {
      balances.set(
        participant.member_id,
        roundMoney((balances.get(participant.member_id) ?? 0) - participant.share_amount),
      );
    }
  }

  const debtors = [...balances.entries()]
    .filter(([, balance]) => balance < -0.009)
    .map(([memberId, balance]) => ({ memberId, balance: Math.abs(balance) }))
    .sort((left, right) => right.balance - left.balance || left.memberId.localeCompare(right.memberId));

  const creditors = [...balances.entries()]
    .filter(([, balance]) => balance > 0.009)
    .map(([memberId, balance]) => ({ memberId, balance }))
    .sort((left, right) => right.balance - left.balance || left.memberId.localeCompare(right.memberId));

  const settlements: DebtSettlement[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amount = roundMoney(Math.min(debtor.balance, creditor.balance));

    if (amount > 0) {
      settlements.push({
        fromMemberId: debtor.memberId,
        toMemberId: creditor.memberId,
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

export function splitEvenly(totalAmount: number, memberIds: string[]) {
  if (!memberIds.length) {
    return [] as { memberId: string; shareAmount: number }[];
  }

  const totalCents = Math.round(totalAmount * 100);
  const baseShare = Math.floor(totalCents / memberIds.length);
  const remainder = totalCents % memberIds.length;

  return memberIds.map((memberId, index) => ({
    memberId,
    shareAmount: (baseShare + (index < remainder ? 1 : 0)) / 100,
  }));
}
