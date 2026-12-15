# Security Specification (Phase 0)

## 1. Data Invariants
1. All documents under `/users/{userId}`, `/users/{userId}/accounts/{accountId}`, and `/users/{userId}/orders/{orderId}` are strictly private to the verified owner (`request.auth.uid == userId` and `request.auth.token.email_verified == true`).
2. Phone numbers (`phone`) are PII and are never readable or listable by any other user.
3. All document IDs (`userId`, `accountId`, `orderId`) must match `^[a-zA-Z0-9_\\-]+$` and have length `<= 128`.
4. `ownerId` and `createdAt` are immutable once created. `createdAt` and `updatedAt` must equal `request.time`.
5. Orders reaching terminal status `completed` cannot be modified afterwards.
6. All string fields enforce explicit `.size()` bounds and regex patterns matching `firebase-blueprint.json`.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/write to `/users/u1/accounts/a1`.
2. Verified user `u2` attempting `get` or `list` on `/users/u1/accounts` (PII cross-tenant read).
3. Verified user `u1` with `email_verified: false` attempting `create` on `/users/u1`.
4. Creating `/users/u1/accounts/a1` with `ownerId: "u2"` (Identity spoofing).
5. Creating `/users/u1/accounts/a1` with invalid phone `"12345"` failing `^1[3-9][0-9]{9}$`.
6. Creating `/users/u1/accounts/a1` with shadow field `isAdmin: true` (Shadow field injection).
7. Creating `/users/u1/accounts/bad$id` with invalid path variable characters.
8. Updating `/users/u1/accounts/a1` to change `ownerId` or `createdAt` (Immortal field mutation).
9. Creating `/users/u1/orders/o1` with client-forged `createdAt` not equal to `request.time`.
10. Creating `/users/u1/orders/o1` with empty `items: []` or oversized `items` list (`> 20`).
11. Updating a `completed` order `/users/u1/orders/o1` back to `preparing` (Terminal state bypass).
12. Deleting or reading arbitrary unknown path `/admin_secrets/doc1` (Default-deny catch-all).
