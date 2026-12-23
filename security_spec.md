# Security Specification: SSP Needs Assessment System

## 1. Data Invariants
1. **Default-Deny Safety Net**: All paths under `/databases/{database}/documents/{document=**}` deny read/write unless explicitly matched.
2. **PDPA Anonymity & Public Submit**: Students submit anonymous survey responses (`submissions/{submissionId}`) without login, strictly requiring `consented == true`, valid `gradeLevel`, `classroom`, `studentNumber`, `round` (`pre`/`post`), `pairKey`, `referenceCode`, `isDemo == false`, and `createdAt == request.time`.
3. **Strict Read/List Protection**: No student or unauthenticated visitor can `get` or `list` submissions. Only the verified bootstrapped admin (`sspsocial2570@gmail.com` with `email_verified == true`) or accounts explicitly listed in `/admins/{uid}` may read, list, or delete submissions.
4. **Immutability**: Once submitted, survey documents cannot be updated (`allow update: if false`).
5. **Bounded Sizes & Strict Keys**: Every string, ID, and map payload is validated with strict key allowlists (`hasAll` + `hasOnly`) and size limits to prevent shadow fields and denial-of-wallet payloads.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Consent Bypass**: `{ consented: false, ... }` on create.
2. **Shadow Field Injection**: `{ ..., isAdmin: true, verified: true }` on create.
3. **Forged Timestamp**: `{ ..., createdAt: "2020-01-01T00:00:00Z" }` instead of `request.time`.
4. **Unauthenticated List Scraping**: `list /submissions` without auth.
5. **Non-Admin Authenticated List**: `list /submissions` as random Gmail user.
6. **Spoofed Unverified Admin Email**: Auth token has `email: "sspsocial2570@gmail.com"` but `email_verified: false`.
7. **ID Poisoning**: Creating `/submissions/` with a 200-char or symbol-laden ID.
8. **Invalid Grade Enum**: `{ gradeLevel: "ป.6", ... }`.
9. **Invalid Round Enum**: `{ round: "midterm", ... }`.
10. **Forged Demo Flag**: Non-admin creating `{ ..., isDemo: true }`.
11. **Post-Submit Tampering**: Attempting `update` on `/submissions/{id}`.
12. **Self-Assigned Admin**: Random user calling `create` or `update` on `/admins/{theirUid}`.
