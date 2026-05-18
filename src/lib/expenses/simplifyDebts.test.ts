import { describe, expect, it } from 'vitest';

import { simplifyDebts, splitEvenly } from './simplifyDebts';

describe('splitEvenly', () => {
  it('splits cents without losing money', () => {
    expect(splitEvenly(100, ['a', 'b', 'c'])).toEqual([
      { memberId: 'a', shareAmount: 33.34 },
      { memberId: 'b', shareAmount: 33.33 },
      { memberId: 'c', shareAmount: 33.33 },
    ]);
  });
});

describe('simplifyDebts', () => {
  it('returns a single settlement for a simple shared expense', () => {
    expect(
      simplifyDebts([
        {
          payerMemberId: 'alice',
          amount: 120,
          participants: [
            { member_id: 'alice', share_amount: 60 },
            { member_id: 'bob', share_amount: 60 },
          ],
        },
      ]),
    ).toEqual([{ fromMemberId: 'bob', toMemberId: 'alice', amount: 60 }]);
  });

  it('settles multiple cross-payments deterministically', () => {
    expect(
      simplifyDebts([
        {
          payerMemberId: 'alice',
          amount: 90,
          participants: [
            { member_id: 'alice', share_amount: 30 },
            { member_id: 'bob', share_amount: 30 },
            { member_id: 'cara', share_amount: 30 },
          ],
        },
        {
          payerMemberId: 'bob',
          amount: 60,
          participants: [
            { member_id: 'alice', share_amount: 20 },
            { member_id: 'bob', share_amount: 20 },
            { member_id: 'cara', share_amount: 20 },
          ],
        },
      ]),
    ).toEqual([
      { fromMemberId: 'cara', toMemberId: 'alice', amount: 40 },
      { fromMemberId: 'cara', toMemberId: 'bob', amount: 10 },
    ]);
  });
});
