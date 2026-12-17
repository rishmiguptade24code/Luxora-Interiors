/**
 * Security Rules Verification Spec for LUXORA INTERIORS
 * Documents the automated test suite verifying the Dirty Dozen invariants against firestore.rules.
 */

export interface DirtyDozenCase {
  id: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    collection: '/users/attacker',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects self-assigned admin role during profile creation',
    payload: { uid: 'attacker', role: 'admin', email: 'attacker@example.com' },
  },
  {
    id: 'DD-02',
    collection: '/users/attacker',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects role elevation during profile update',
    payload: { role: 'admin' },
  },
  {
    id: 'DD-03',
    collection: '/users/victim',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects cross-user PII read on /users/{userId}',
  },
  {
    id: 'DD-04',
    collection: '/orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects unscoped list query on /orders without userId filter',
  },
  {
    id: 'DD-05',
    collection: '/orders/ord_spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects order creation with spoofed userId',
    payload: { userId: 'victim', orderRef: 'LUX-1', totalInr: 1000 },
  },
  {
    id: 'DD-06',
    collection: '/orders/ord_fraud',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects creating a Razorpay order pre-marked as paid from client',
    payload: { userId: 'attacker', paymentMethod: 'razorpay', paymentStatus: 'paid' },
  },
  {
    id: 'DD-07',
    collection: '/orders/ord_delivered',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects mutating a delivered order by non-admin user',
    payload: { orderStatus: 'cancelled' },
  },
  {
    id: 'DD-08',
    collection: '/consultations/con_shadow',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects consultation creation containing unknown shadow keys',
    payload: { userId: 'attacker', shadowApproved: true },
  },
  {
    id: 'DD-09',
    collection: '/products/prod_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects product price tampering by non-admin customer',
    payload: { priceInr: 1 },
  },
  {
    id: 'DD-10',
    collection: '/products/' + 'a'.repeat(200),
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects oversized document ID via isValidId guard',
  },
  {
    id: 'DD-11',
    collection: '/admins/spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects writing to /admins by non-admin user',
  },
  {
    id: 'DD-12',
    collection: '/contact_messages',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects reading customer contact PII by non-admin user',
  },
];
