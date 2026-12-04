/**
 * Firestore Security Rules Verification Spec
 * Maps each of the 12 Dirty Dozen adversarial payloads to the expected security gate.
 */
export interface DirtyDozenCheck {
  id: number;
  name: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_AUDIT: DirtyDozenCheck[] = [
  {
    id: 1,
    name: 'Unauthenticated read of exam',
    targetPath: '/exams/sejarah-x-sem1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() requires request.auth != null'
  },
  {
    id: 2,
    name: 'Unverified email write to user profile',
    targetPath: '/users/uid1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() requires email_verified == true'
  },
  {
    id: 3,
    name: 'Self-promotion to admin',
    targetPath: '/admins/studentUid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isBootstrappedAdmin() restricts /admins writes'
  },
  {
    id: 4,
    name: 'PII snooping on another student contact',
    targetPath: '/users/studentB/private/contact',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isOwner(userId) || isAdmin()'
  },
  {
    id: 5,
    name: 'Ghost field shadow update on submission',
    targetPath: '/submissions/sejarah-x-sem1_uidA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidSubmission() keys().hasOnly(...) + affectedKeys().hasOnly(...)'
  },
  {
    id: 6,
    name: 'Spoofed studentUid on submission create',
    targetPath: '/submissions/sejarah-x-sem1_uidB',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().studentUid == request.auth.uid'
  },
  {
    id: 7,
    name: 'Reading draft exam paper as student',
    targetPath: '/examPapers/draft-exam-1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'exams/{examId}.status == published'
  },
  {
    id: 8,
    name: 'Peeking at answer keys while in_progress',
    targetPath: '/answerKeys/sejarah-x-sem1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'submission.status in [submitted, graded]'
  },
  {
    id: 9,
    name: 'Peeking at answer keys when showResultToStudent is false',
    targetPath: '/answerKeys/sejarah-xi-paket1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'exams/{examId}.showResultToStudent == true'
  },
  {
    id: 10,
    name: 'Modifying answers after submission',
    targetPath: '/submissions/sejarah-x-sem1_uidA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'existing().status == in_progress terminal state lock'
  },
  {
    id: 11,
    name: 'ID poisoning with invalid characters or >128 length',
    targetPath: '/exams/invalid$id',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(examId) regex ^[a-zA-Z0-9_\\-]+$'
  },
  {
    id: 12,
    name: 'Client timestamp forgery on submission create',
    targetPath: '/submissions/sejarah-x-sem1_uidA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time && incoming().startedAt == request.time'
  }
];
