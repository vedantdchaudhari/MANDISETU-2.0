# MANDISETU 2.0 Security Specification

## 1. Data Invariants
1. **User Identity & Role Integrity**: Users can only read/write their own `/users/{userId}` document and `/users/{userId}/private/*` profile; role escalation is blocked on update, and only verified emails (`email_verified == true`) can write.
2. **PII Isolation**: Mobile numbers, email addresses, survey/gat numbers, 7/12 and 8A metadata are stored under `/users/{userId}/private/{docId}` and never exposed to list queries by other users.
3. **Document Vault Isolation**: Documents under `/users/{userId}/documents/{docId}` can only be read, created, updated, or deleted by the owning `userId`.
4. **FPO Pool Governance**: FPO Pools (`/fpoPools/{poolId}`) can only be created or edited by their owning `adminUid` (or bootstrapped admin). Farmer contributions under `/fpoPools/{poolId}/contributions/{contributionId}` require an existing `fpoPool` parent document and must match `request.auth.uid == farmerUid`.
5. **Transport & Orders Ownership**: Transport bookings belong strictly to `farmerUid`; marketplace orders can be read/listed only by the owning `farmerUid`, `fpoAdminUid`, or admin, and status updates follow strict action branches with terminal locking on `payment_credited`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated write to `/users/u1/private/profile`.
2. Unverified email (`email_verified: false`) attempting admin spoof on `/fpoPools/p1`.
3. Shadow field injection (`isVerified: true`) on `/users/u1/documents/d1`.
4. Oversized document ID (`> 128` chars or containing `/`) on `/orders/{orderId}`.
5. Spoofed `farmerUid` when creating a `transportBookings` document.
6. Modifying immutable `createdAt` or `ownerId` during `FarmDocument` update.
7. Client-forged timestamp (`createdAt != request.time`) on `MarketplaceOrder` create.
8. Updating an order after it reaches terminal status `payment_credited`.
9. Blanket `list` query on `/users/u2/documents` by `u1`.
10. Blanket `list` query on `/orders` without `farmerUid == auth.uid` constraint by a non-owner.
11. Creating a `PoolContribution` referencing a non-existent `fpoPools/{poolId}`.
12. Injecting an unbounded string (`> 1000` chars) into `FarmDocument.notes`.
13. **Buyer & Farmer Marketplace Isolation**: `registeredBuyers/{buyerId}` prevents clients from elevating `verificationStatus` to `verified` without admin approval; `produceListings/{listingId}` excludes private minimum acceptable prices (never exposed to buyers); `produceOffers/{offerId}` restricts reads/writes strictly to the participating `buyerUid`, `farmerUid`, or admin; `marketplaceOrders/{orderId}` locks updates once `stage == 'order_completed'`; `demoResetLogs/{logId}` is strictly admin-only.

