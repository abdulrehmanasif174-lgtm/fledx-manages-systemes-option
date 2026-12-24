# FLEDX Firestore Security Spec (Phase 0 — Payload-First TDD)

## 1. Core Data Invariants
1. Only authenticated users with `request.auth.token.email_verified == true` may perform writes or access protected collections.
2. Only the bootstrapped Super Admin (`abdulrehmanasif174@gmail.com`, verified email) OR an `/admins/{uid}` record with `status == 'APPROVED'` and an allowed `role` can access admin operations.
3. No user can create or edit their own `/admins/{uid}` record to escalate `role` or set `status: 'APPROVED'`.
4. `registration_requests` created by non-admins MUST start with `status == 'PENDING'` and `requesterUid == request.auth.uid`, and cannot request `SUPER_ADMIN`.
5. Every document ID path parameter must match `^[a-zA-Z0-9_-]+$` and be `<= 128` chars (`isValidId`).
6. Every `create` validates exact required and allowed keys (`hasAll` + `hasOnly`), preventing shadow/ghost fields.
7. Every `update` validates `isValid[Entity](incoming())`, enforces immutable `createdAt`, enforces `updatedAt == request.time`, and restricts modified keys via `affectedKeys().hasOnly(...)`.
8. PII collections (`riders`, `documents`, `oil_changes`, `admins`, `registration_requests`) never allow blanket reads or unverified listing.
9. `activity_logs` are append-only (no client updates or deletes).
10. `deleted_records` and `backups` are restricted to approved admins (`SUPER_ADMIN` / `ADMIN` for mutations).
11. `system_config` mutations are restricted to `SUPER_ADMIN`.
12. Raw binary blobs and secret hashes (`PINHash`, `PasswordHash`, `TokenHash`) are never stored in Firestore documents.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. **Self-Role Escalation (`admins/user-uid`)**: Non-admin creates `{ adminId: "u1", uid: "user-uid", email: "attacker@gmail.com", displayName: "Attacker", role: "SUPER_ADMIN", status: "APPROVED", version: 1, createdAt: NOW, updatedAt: NOW }`.
2. **Unverified Admin Email Spoof (`admins/spoof-uid`)**: Token has `email: "abdulrehmanasif174@gmail.com"` with `email_verified: false` attempting `read`/`write` on `/bikes/BIKE-1`.
3. **Self-Approval Update (`registration_requests/REQ-1`)**: Requester updates own request changing `status` from `"PENDING"` to `"APPROVED"`.
4. **Shadow Field Injection (`bikes/BIKE-100`)**: Create payload includes all required Bike fields plus ghost field `isVerified: true` / `bypassAdmin: true`.
5. **ID Poisoning (`bikes/<130-char-invalid-id!@#$>`)**: Create or get using an invalid or oversized document ID.
6. **Oversized String DoS (`riders/R-1`)**: Rider `fullName` exceeds 140 chars (`"A".repeat(2000)`).
7. **PII Blanket List (`riders`)**: Unapproved signed-in user attempts unfiltered `list` query on `/riders`.
8. **Cross-Rider Read (`documents/DOC-OTHER`)**: Rider A attempts `get` on Rider B's document (`ownerUid != request.auth.uid`).
9. **Client Timestamp Spoofing (`handovers/HND-1`)**: Create payload sets `createdAt` to `"2020-01-01T00:00:00Z"` instead of `request.time`.
10. **Audit Log Tampering (`activity_logs/LOG-1`)**: Any user (even admin) attempts `update` or `delete` on an existing audit log entry.
11. **Viewer Mutation (`bikes/BIKE-1`)**: Approved admin with `role == 'VIEWER'` attempts `update` on `bikeStatus`.
12. **Type Poisoning on Allowed Key (`bikes/BIKE-1`)**: Update sets `currentKm: "not-a-number"` or `bikeStatus: "HACKED_STATUS"`.
