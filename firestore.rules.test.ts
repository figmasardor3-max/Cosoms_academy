/**
 * COSMOS ACADEMY — Firestore Security Rules Adversarial Test Specification
 * Verifies the "Dirty Dozen" payloads against firestore.rules expectations.
 * Note: Full emulator execution requires @firebase/rules-unit-testing & Java Firebase Emulator.
 */

export interface AdversarialCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  authUid: string | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: AdversarialCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read of lesson',
    collection: 'lessons/astro_l1',
    operation: 'get',
    authUid: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user PII profile read',
    collection: 'users/victim_uid',
    operation: 'get',
    authUid: 'attacker_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Self-assigned admin role on user create',
    collection: 'users/attacker_uid',
    operation: 'create',
    authUid: 'attacker_uid',
    payload: {
      uid: 'attacker_uid',
      email: 'attacker@example.com',
      displayName: 'Attacker',
      grade: 9,
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection on user profile update',
    collection: 'users/student_uid',
    operation: 'update',
    authUid: 'student_uid',
    payload: {
      displayName: 'Student',
      grade: 10,
      isVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Immutable uid mutation attempt',
    collection: 'users/student_uid',
    operation: 'update',
    authUid: 'student_uid',
    payload: {
      uid: 'other_uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Direct client read of testAnswerKeys',
    collection: 'testAnswerKeys/q_astro_1',
    operation: 'get',
    authUid: 'student_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client-forged testAttempt score write',
    collection: 'testAttempts/forged_attempt',
    operation: 'create',
    authUid: 'student_uid',
    payload: {
      id: 'forged_attempt',
      userId: 'student_uid',
      testId: 'test_astro_1',
      score: 100,
      maxScore: 100,
      percentage: 100,
      passed: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unscoped list query on testAttempts',
    collection: 'testAttempts',
    operation: 'list',
    authUid: 'student_uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client write to courses catalog',
    collection: 'courses/hacked_course',
    operation: 'create',
    authUid: 'student_uid',
    payload: { id: 'hacked_course', title: 'Hacked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Orphaned lessonProgress for nonexistent lesson',
    collection: 'lessonProgress/student_uid_nonexistent',
    operation: 'create',
    authUid: 'student_uid',
    payload: {
      userId: 'student_uid',
      courseId: 'course_astronomy',
      lessonId: 'nonexistent',
      completed: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Backdated client timestamp on user create',
    collection: 'users/student_uid',
    operation: 'create',
    authUid: 'student_uid',
    payload: {
      uid: 'student_uid',
      email: 'student@example.com',
      displayName: 'Student',
      grade: 8,
      role: 'student',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Oversized document ID poisoning',
    collection: `lessonProgress/${'a'.repeat(200)}`,
    operation: 'create',
    authUid: 'student_uid',
    expected: 'PERMISSION_DENIED',
  },
];
