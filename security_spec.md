# Security Specification: Rakshika Shield Access Controls

This document defines the mathematical invariants and validation assertions protecting the user profile and contacts collections in Firestore.

## 1. Data Invariants

1. **User Profile Ownership**: A user profile document (`/users/{userId}`) can only be created or modified by the user with the corresponding `request.auth.uid`. No user can read or modify another user's profile.
2. **Contact Integrity**: A safety contact (`/users/{userId}/contacts/{contactId}`) must have a `userId` field exactly matching the current user's UID. The parent `userId` in the path must also match the authenticated user.
3. **Role Lock**: Standard users cannot modify their `role` field after creation to prevent privilege escalation to `admin` or `guardian`.
4. **Verified Communications**: Outbound data mutations are restricted to users whose emails are verified (if verification is enabled, otherwise standard auth validation).

---

## 2. The "Dirty Dozen" Payloads (Exploit Vector Audits)

These mock payloads represent unauthorized mutations that our Firestore rules must actively block with `PERMISSION_DENIED`.

### Pillar 1: Identity Spoofing & Profiling
1. **Malicious Profile Hijack**: Creating/modifying a user profile with ID `attacker_uid` but passing `uid: "victim_uid"`.
2. **Contact Shadow Theft**: Writing a contact under `users/victim_uid/contacts/contact_1` while authenticated as `attacker_uid`.
3. **Impersonate User Email**: Attempting to set `email: "admin@rakshika.gov"` inside a user profile to spoof system identity.

### Pillar 2: Privilege Escalation
4. **Self-Promoted Admin**: Registering a profile with `role: "admin"` to access the admin console dashboard.
5. **Post-Onboarding Role Hijack**: Updating an existing standard profile's `role` from `"user"` to `"admin"`.

### Pillar 3: Schema & Size Abuse (Denial of Wallet)
6. **Gigabyte ID Poisoning**: Trying to create a contact document with a 1MB string as the document ID.
7. **Volumetric Buffer Overflow**: Setting a contact `name` containing a 500KB random payload.
8. **Contact Relation Violation**: Saving a contact with `relation: "Attacker_Vibe"` (violating the strict enum constraint).
9. **No-Owner Contact Creation**: Saving a contact document with `userId: null` or omitting it entirely.

### Pillar 4: Temporal Spoofing
10. **Spoofed Historic Timestamp**: Submitting `createdAt: "1970-01-01T00:00:00Z"` to trick security logs.
11. **Future Mutation Injection**: Sending a profile update with a manually configured `updatedAt` far in the future.
12. **Zombie Update Injection**: Modifying the immutable `createdAt` field in a profile or contact record to bypass temporal tracing.

---

## 3. Test Cases (Verification Blueprint)

We verify these invariants inside our Firebase security rules and client-side defensive validation layers.
