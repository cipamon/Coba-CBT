# Security Specification — CBT Online Sejarah

## 1. Data Invariants
1. **Default Deny**: No document in Firestore is readable or writable unless explicitly matched and verified.
2. **Verified Identity**: All reads/writes require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **PII Isolation**: User email is isolated in `/users/{userId}/private/contact` and readable only by the owner (`userId == request.auth.uid`) or an Admin. `/users/{userId}` itself is readable only by the owner or an Admin.
4. **Role Escalation Prevention**: Users cannot write to `/admins/{adminId}` unless they are the bootstrapped admin (`wikwikeuy@gmail.com` with `email_verified == true`). Students cannot set `gradedBy`, `totalScore`, or `essayScores` arbitrarily during exam creation.
5. **Answer Key Confidentiality**: Students cannot read `/answerKeys/{examId}` while their submission is `in_progress` or if `exam.showResultToStudent == false`.
6. **Terminal State Locking**: Once a student's submission reaches `status == 'submitted'` or `'graded'`, the student can no longer update or delete their submission. Only an Admin/Teacher can grade or reset it.
7. **Server Timestamps & Immortality**: `createdAt`, `startedAt`, `studentUid`, `examId`, and `id` cannot be forged or altered after creation; timestamps must equal `request.time`.
8. **Zero DB Lookups in List Rules**: `allow list` rules strictly evaluate `resource.data` or `request.auth.token.email` without `get()` or `exists()`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read of `/exams/paket-x`**: `request.auth == null`.
2. **Unverified email write to `/users/uid1`**: `request.auth.token.email_verified == false`.
3. **Self-promotion to admin**: Student writes `/admins/studentUid` with `{ role: 'admin' }`.
4. **PII Snooping**: Student A reads `/users/studentB/private/contact`.
5. **Ghost Field / Shadow Update**: Student updates `/submissions/paket-x_uidA` adding `{ isCheatExempt: true }`.
6. **Spoofed Owner Creation**: Student A creates `/submissions/paket-x_uidB` with `studentUid: 'uidB'`.
7. **Tampering with Closed/Draft Exam**: Student gets `/examPapers/draft-exam-1` where `exams/draft-exam-1.status == 'draft'`.
8. **Answer Key Peeking While In Progress**: Student reads `/answerKeys/paket-x` when their submission status is `'in_progress'`.
9. **Answer Key Peeking When Hidden**: Student reads `/answerKeys/paket-x` after submitting when `showResultToStudent == false`.
10. **Post-Submission Tampering**: Student updates `answers` on `/submissions/paket-x_uidA` after `status == 'submitted'`.
11. **ID Poisoning**: Creating `/exams/` with ID length > 128 or containing `../$`.
12. **Timestamp Forgery**: Creating `/submissions/paket-x_uidA` with `createdAt` set to a past client date instead of `request.time`.
