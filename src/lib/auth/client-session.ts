'use client';

import { MOCK_TEACHERS, MOCK_STUDENTS, MOCK_ADMINS } from '@/lib/mock-data/mock-portal-data';

export type MockUserRole = 'admin' | 'teacher' | 'student' | 'parent';

export interface MockPortalSession {
  mode: 'preview';
  userId: string;
  role: MockUserRole;
  user: {
    id: string;
    email: string;
    full_name: string;
  };
}

/**
 * Client-side mock session for frontend prototype.
 * In production, this would be replaced with real auth state from NextAuth or similar.
 */
export function useMockPortalSession(role: MockUserRole = 'teacher'): MockPortalSession {
  // In a real app, this would read from auth context/cookies
  // For prototype, we'll use a default based on the role
  
  const mockSessions: Record<MockUserRole, MockPortalSession> = {
    admin: {
      mode: 'preview',
      userId: MOCK_ADMINS[0].id,
      role: 'admin',
      user: {
        id: MOCK_ADMINS[0].id,
        email: MOCK_ADMINS[0].email,
        full_name: MOCK_ADMINS[0].full_name,
      },
    },
    teacher: {
      mode: 'preview',
      userId: MOCK_TEACHERS[0].profile_id,
      role: 'teacher',
      user: {
        id: MOCK_TEACHERS[0].profile_id,
        email: MOCK_TEACHERS[0].email,
        full_name: MOCK_TEACHERS[0].full_name,
      },
    },
    student: {
      mode: 'preview',
      userId: MOCK_STUDENTS[0].profile_id,
      role: 'student',
      user: {
        id: MOCK_STUDENTS[0].profile_id,
        email: MOCK_STUDENTS[0].email,
        full_name: MOCK_STUDENTS[0].full_name,
      },
    },
    parent: {
      mode: 'preview',
      userId: MOCK_ADMINS[0].id, // Using admin as parent placeholder
      role: 'parent',
      user: {
        id: MOCK_ADMINS[0].id,
        email: 'parent@plpc.in',
        full_name: 'Test Parent',
      },
    },
  };

  return mockSessions[role] || mockSessions.teacher;
}

/**
 * Get mock teacher data for the current session
 */
export function useMockTeacherSession() {
  const session = useMockPortalSession('teacher');
  const teacher = MOCK_TEACHERS.find(t => t.profile_id === session.userId) || MOCK_TEACHERS[0];
  return { session, teacher };
}

/**
 * Get mock student data for the current session
 */
export function useMockStudentSession() {
  const session = useMockPortalSession('student');
  const student = MOCK_STUDENTS.find(s => s.profile_id === session.userId) || MOCK_STUDENTS[0];
  return { session, student };
}

/**
 * Get mock admin data for the current session
 */
export function useMockAdminSession() {
  const session = useMockPortalSession('admin');
  return { session, admin: MOCK_ADMINS[0] };
}

/**
 * Get mock parent data for the current session
 */
export function useMockParentSession() {
  const session = useMockPortalSession('parent');
  return { session, parent: MOCK_ADMINS[0] };
}