import { describe, expect, it } from 'vitest';

import { simplifyDebts, splitEvenly } from './simplifyDebts';

describe('splitEvenly', () => {
  it('splits cents without losing money', () => {
    expect(splitEvenly(100, ['a', 'b', 'c'])).toEqual([
      { userId: 'a', shareAmount: 33.34 },
      { userId: 'b', shareAmount: 33.33 },
      { userId: 'c', shareAmount: 33.33 },
    ]);
  });
});

describe('simplifyDebts', () => {
  it('returns a single settlement for a simple shared expense', () => {
    expect(
      simplifyDebts([
        {
          payerId: 'alice',
          amount: 120,
          participants: [
            { user_id: 'alice', share_amount: 60 },
            { user_id: 'bob', share_amount: 60 },
          ],
        },
      ]),
    ).toEqual([{ fromUserId: 'bob', toUserId: 'alice', amount: 60 }]);
  });

  it('settles multiple cross-payments deterministically', () => {
    expect(
      simplifyDebts([
        {
          payerId: 'alice',
          amount: 90,
          participants: [
            { user_id: 'alice', share_amount: 30 },
            { user_id: 'bob', share_amount: 30 },
            { user_id: 'cara', share_amount: 30 },
          ],
        },
        {
          payerId: 'bob',
          amount: 60,
          participants: [
            { user_id: 'alice', share_amount: 20 },
            { user_id: 'bob', share_amount: 20 },
            { user_id: 'cara', share_amount: 20 },
          ],
        },
      ]),
    ).toEqual([
      { fromUserId: 'cara', toUserId: 'alice', amount: 40 },
      { fromUserId: 'cara', toUserId: 'bob', amount: 10 },
    ]);
  });
});
