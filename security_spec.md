# Security Specification for Reese Digital Studios

## Data Invariants
1. Leads can be submitted publicly but only read by authenticated admins.
2. Bookings follow the same pattern as leads.
3. System settings can only be managed by authenticated users (admins).
4. AI Chat sessions are private to the authenticated user.
5. Projects are managed by authenticated admins.

## The Dirty Dozen Payloads (Rejection Tests)
1. Unauthenticated user trying to read leads collection.
2. Authenticated user trying to read another user's `ai_chats`.
3. Unauthenticated user trying to delete a booking.
4. Payload with 1MB string in `contactName` field.
5. Payload with extra `isAdmin: true` field on a `Lead` document.
6. Payload missing required `createdAt` field.
7. Updating a `Lead`'s `createdAt` field (immortality test).
8. Creating a `SystemSetting` without being authenticated.
9. Injecting script tags in `notes` field.
10. Rapid-fire lead creation (rate limiting at rule level).
11. Reading `system_settings` without authentication.
12. Modifying a closed project's status by an unauthorized user.

## Test Runner (Reference)
Detailed tests in `firestore.rules.test.ts` (conceptual).
