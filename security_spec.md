# Security Specification — Design Your 2027

## 1. Data Invariants
- Every user profile document at `/users/{userId}` is readable, creatable, updatable, and deletable **only** by the authenticated owner (`request.auth.uid == userId`).
- Every section document at `/users/{userId}/sections/{sectionId}` is readable, creatable, updatable, and deletable **only** by the authenticated owner (`request.auth.uid == userId`), and `ownerId` must remain immutable.
- `sectionId` is strictly constrained to the allowlist of valid planner sections: `dreamboard`, `calendar`, `manifestation`, `goals`, `todos`, `finance`, `wellness`, `bloom`.
- No user can list `/users` globally or query another user's `/users/{otherId}/sections`.
- No shadow fields are accepted on create or update (`hasAll` + `hasOnly` + `affectedKeys().hasOnly`).
- All timestamps (`createdAt`, `updatedAt`) are strictly verified against `request.time`.
- All path IDs match `^[a-zA-Z0-9_-]+$` and `<= 128` chars.
- Images uploaded by users are resized/compressed client-side and stored in localStorage / IndexedDB (keeping Firestore documents compact and strictly under 1MB, never storing raw multi-MB blobs).

## 2. Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/alice`.
2. User `bob` reading `/users/alice`.
3. User `bob` writing `/users/alice` with `ownerId: "bob"`.
4. User `alice` creating `/users/alice` with `ownerId: "bob"` (identity spoofing).
5. User `alice` creating `/users/alice` with extra shadow field `{ isAdmin: true }`.
6. User `alice` creating `/users/alice` with invalid theme `"neon_hacker"`.
7. User `alice` creating `/users/alice` with 500-char nickname.
8. User `alice` updating `/users/alice` with forged `createdAt` or changed `ownerId`.
9. User `alice` writing `/users/alice/sections/arbitrary_id` (invalid section ID).
10. User `alice` writing `/users/alice/sections/todos` with client-forged `updatedAt`.
11. User `bob` listing `/users/alice/sections`.
12. Unauthenticated user writing to `/test/connection` or any undeclared collection `/secrets/key`.
