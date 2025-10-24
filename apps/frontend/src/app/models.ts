export interface BaseUser {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface Teacher extends BaseUser {
  instrument?: string;
  experience?: number;
  bio?: string;
  hourlyRate?: number;
}

export interface Student extends BaseUser {
  instrument?: string;
  notes?: string;
  skillLevel?: string;
  teacherId?: string | null;
}

export type LessonStatus =
  | 'REQUESTED'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface Lesson {
  id: string;
  teacherId: string;
  studentId: string;
  startTime: string; // ISO
  endTime: string; // ISO
  status: LessonStatus;
  notes?: string;
  subject?: string;
}
