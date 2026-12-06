export type NavSection =
  | 'home'
  | 'question-papers'
  | 'lab-manuals'
  | 'syllabus'
  | 'timetable'
  | 'exam-prep'
  | 'calculators'
  | 'study-arena'
  | 'tools'
  | 'admin';

export type ResourceCategory = 'Question Paper' | 'Lab Manual' | 'Syllabus';

export type ExamType =
  | 'Internal Assessment'
  | 'Mid-Semester'
  | 'End-Semester'
  | 'Model Exam'
  | 'Supplementary'
  | 'Lab Manual'
  | 'Syllabus';

export type SyllabusStatus = 'Current' | 'Archived';

export interface SubjectInfo {
  code: string;
  name: string;
  shortName: string;
  semester: string;
  credits: number;
  regulation: string;
  accent: string;
}

export interface AcademicResource {
  id: string;
  title: string;
  fileName: string;
  fileUrl: string;
  subjectCode: string;
  subjectName: string;
  category: ResourceCategory;
  semester: string;
  year: number;
  examType: ExamType;
  regulation: string;
  format: 'PDF';
  syllabusStatus?: SyllabusStatus;
  description: string;
  topics: string[];
  addedAt: string;
}

export interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  startTime: string; // HH:MM (24h)
  endTime: string;   // HH:MM (24h)
  subjectCode: string;
  subjectName: string;
  room: string;
  type: 'Lecture' | 'Lab' | 'Tutorial';
  faculty: string;
}

export interface StudentProfile {
  name: string;
  registerNumber: string;
  department: string;
  section: string;
  semester: string;
  academicYear: string;
  isDemo: boolean;
}

export interface SubjectAttendance {
  subjectCode: string;
  subjectName: string;
  attended: number;
  total: number;
}

export interface SubjectMarks {
  subjectCode: string;
  subjectName: string;
  ct1: number;
  ct1Max: number;
  ct2: number;
  ct2Max: number;
  assignment: number;
  assignmentMax: number;
  totalInternal: number;
  maxInternal: number;
}

export interface SrmDashboardData {
  profile: StudentProfile;
  attendance: SubjectAttendance[];
  marks: SubjectMarks[];
}

export interface PracticeQuestion {
  question: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  hints: string[];
}

export type MasteryLevel = 'not-started' | 'review' | 'mastered';

export interface SyllabusTopic {
  id: string;
  title: string;
  keywords: string[];
  weightage: 'High' | 'Medium' | 'Core';
}

export interface SyllabusUnit {
  unitNumber: number;
  title: string;
  topics: SyllabusTopic[];
}

export interface SubjectSyllabus {
  subjectCode: string;
  units: SyllabusUnit[];
}

export interface FlashcardItem {
  id: string;
  subjectCode: string;
  unit: string;
  front: string;
  back: string;
  formula?: string;
  isCustom?: boolean;
}

export interface ExamCountdownItem {
  id: string;
  title: string;
  subjectCode: string;
  date: string; // YYYY-MM-DD
  examType: 'CT-1' | 'CT-2' | 'Model Exam' | 'End-Semester' | 'Lab Practical';
}
