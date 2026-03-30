export interface User {
  id?: number;
  email: string;
  roles: string[];
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
}

export interface Student {
  '@id'?: string;
  id: number;
  firstName: string;
  lastName: string;
  gender: string;
  birthDate: string;
  email?: string;
  phone?: string;
  address?: string;
  schoolClass?: { id: number; name: string; level: string };
  isActive: boolean;
  createdAt: string;
}

export interface Subject {
  '@id'?: string;
  id: number;
  name: string;
  code: string;
  coefficient: number;
  color?: string;
  isActive: boolean;
}

export interface School {
  '@id'?: string;
  id: number;
  name: string;
  level: string;
}

export interface Grade {
  '@id'?: string;
  id: number;
  student: { '@id'?: string; id: number; firstName: string; lastName: string; schoolClass?: any };
  subject: { '@id'?: string; id: number; name: string; color?: string; coefficient?: number };
  value: number;
  examType: string;
  examName?: string;
  examDate: string;
  comment?: string;
  appreciation?: string;
  createdAt: string;
}

export interface Attendance {
  '@id'?: string;
  id: number;
  student: { '@id'?: string; id: number; firstName: string; lastName: string };
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  reason?: string;
  createdAt: string;
}

export interface Homework {
  '@id'?: string;
  id: number;
  title: string;
  description: string;
  subject: { '@id'?: string; id: number; name: string; color?: string };
  schoolClass: { id: number; name: string };
  deadline: string;
  isActive: boolean;
  createdAt: string;
}

export interface Notification {
  '@id'?: string;
  id: number;
  title: string;
  message: string;
  type: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface HydraCollection<T> {
  '@context'?: string;
  '@id'?: string;
  '@type'?: string;
  'hydra:totalItems': number;
  'hydra:member': T[];
}

// ── Navigation param types ────────────────────────────────────────────────────
export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  StudentDetail: { studentId: number };
  GradeDetail: { grade: Grade };
  HomeworkDetail: { homework: Homework };
  AddGrade: { editGrade?: Grade } | undefined;
  AddStudent: { editStudent?: Student } | undefined;
  AddHomework: { editHomework?: Homework } | undefined;
  AddAttendance: undefined;
};
