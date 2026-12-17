# LUXORA INTERIORS — Firestore Security Specification

## 1. Data Invariants
1. Every user document `/users/{userId}` can only be read or written by the authenticated owner (`request.auth.uid == userId`) or a verified administrator (`isAdmin()`). Users can never assign themselves `role: 'admin'`.
2. Subcollections under `/users/{userId}` (addresses, home_profiles, wishlists, carts, ai_designs, chat_conversations) strictly enforce parent ownership `request.auth.uid == userId` and `isValidId()` on all document path parameters.
3. Public catalog collections (`/products`, `/interior_designs`, `/design_packages`) are readable by everyone, and writable ONLY by verified administrators (`isAdmin()`).
4. Customer transactional documents (`/orders`, `/consultations`, `/design_projects`) enforce `incoming().userId == request.auth.uid` on creation, `resource.data.userId == request.auth.uid || isAdmin()` on `get` and `list`, and block clients from forging `paymentStatus: 'paid'` on Razorpay orders or changing terminal statuses (`delivered`, `cancelled`, `completed`, `rejected`) without `isAdmin()`.
5. All timestamps (`createdAt`, `updatedAt`) are strictly validated against `request.time`.
6. Every string field enforces `.size()` limits and every array enforces `.size() <= MAX` bounds.
7. `/reviews` only allows public reads when `resource.data.approved == true`; unapproved reviews are visible only to their author or `isAdmin()`.
8. `/contact_messages` and `/newsletter_subscribers` allow write-only submissions with strict size/field validation and deny non-admin reads to prevent PII scraping.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Privilege Escalation on Signup**: `POST /users/user123` with `{ role: 'admin', ... }` -> Denied (`role == 'customer'` required).
2. **Profile Role Shadow Update**: `PATCH /users/user123` with `{ role: 'admin' }` -> Denied (`affectedKeys().hasOnly(...)` excludes `role`).
3. **Cross-User PII Read**: Authenticated as `userA`, `GET /users/userB` -> Denied (`isOwner` fails).
4. **Unscoped List Scraping on Orders**: Authenticated as `userA`, `LIST /orders` without `where('userId', '==', 'userA')` -> Denied (`resource.data.userId == request.auth.uid` fails).
5. **Owner Spoofing on Order Create**: Authenticated as `userA`, `CREATE /orders/ord1` with `userId: 'userB'` -> Denied.
6. **Payment Fraud (Client Setting Paid)**: Authenticated as `userA`, `CREATE /orders/ord1` with `paymentMethod: 'razorpay', paymentStatus: 'paid'` -> Denied (client can only create `paymentStatus: 'pending'`, or verified via server-validated update / COD pending).
7. **Terminal Order Tampering**: Authenticated as `userA`, `UPDATE /orders/ord1` when `existing().orderStatus == 'delivered'` -> Denied.
8. **Shadow Field Injection on Consultation**: `CREATE /consultations/c1` with extra `isApprovedBySystem: true` -> Denied (`hasOnly` check).
9. **Catalog Defacement by Customer**: Authenticated as non-admin `userA`, `UPDATE /products/p1` with `{ priceInr: 1 }` -> Denied (`isAdmin()` fails).
10. **ID Poisoning**: `GET /products/${'a'.repeat(300)}` -> Denied (`isValidId` fails).
11. **Unverified Admin Spoofing**: User signs in with unverified email matching admin email -> Denied (`email_verified == true` required).
12. **Reading Contact Messages PII**: Authenticated as `userA`, `LIST /contact_messages` -> Denied (admin-only read).
