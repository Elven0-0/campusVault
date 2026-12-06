import { SrmDashboardData } from '../types';

export const DEMO_SRM_DATA: SrmDashboardData = {
  profile: {
    name: 'Aarav Subramanian (Demo Student)',
    registerNumber: 'RA2611003010142',
    department: 'B.Tech CSE (Information Technology)',
    section: 'Section AO1',
    semester: 'Semester 1',
    academicYear: '2026–2027',
    isDemo: true,
  },
  attendance: [
    { subjectCode: '26EEE1001T', subjectName: 'Electrical and Electronics Engineering', attended: 28, total: 34 },
    { subjectCode: '26CSE1002J', subjectName: 'Programming for Problem Solving', attended: 36, total: 40 },
    { subjectCode: '26MAB1001T', subjectName: 'Calculus and Linear Algebra', attended: 24, total: 35 },
    { subjectCode: '26PYB1001J', subjectName: 'Stat and Quant Computational Intelligence', attended: 26, total: 32 },
  ],
  marks: [
    { subjectCode: '26EEE1001T', subjectName: 'Electrical and Electronics Engineering', ct1: 11.5, ct1Max: 15, ct2: 12.0, ct2Max: 15, assignment: 16.0, assignmentMax: 20, totalInternal: 39.5, maxInternal: 50 },
    { subjectCode: '26CSE1002J', subjectName: 'Programming for Problem Solving', ct1: 14.0, ct1Max: 15, ct2: 13.5, ct2Max: 15, assignment: 18.5, assignmentMax: 20, totalInternal: 46.0, maxInternal: 50 },
    { subjectCode: '26MAB1001T', subjectName: 'Calculus and Linear Algebra', ct1: 8.5, ct1Max: 15, ct2: 9.0, ct2Max: 15, assignment: 13.0, assignmentMax: 20, totalInternal: 30.5, maxInternal: 50 },
    { subjectCode: '26PYB1001J', subjectName: 'Stat and Quant Computational Intelligence', ct1: 12.5, ct1Max: 15, ct2: 13.0, ct2Max: 15, assignment: 17.0, assignmentMax: 20, totalInternal: 42.5, maxInternal: 50 },
  ],
};

export function calculateAttendanceProjection(attended: number, total: number, targetPercent: number) {
  const safeTotal = Math.max(total, 1);
  const currentPercent = (attended / safeTotal) * 100;
  const targetRatio = Math.min(Math.max(targetPercent, 1), 99) / 100;

  if (currentPercent >= targetPercent) {
    const maxSkippable = Math.max(0, Math.floor(attended / targetRatio - total));
    return {
      status: 'safe' as const,
      currentPercent,
      classesNeeded: 0,
      classesSkippable: maxSkippable,
    };
  }

  const classesNeeded = Math.max(
    0,
    Math.ceil((targetRatio * total - attended) / (1 - targetRatio))
  );
  return {
    status: 'deficit' as const,
    currentPercent,
    classesNeeded,
    classesSkippable: 0,
  };
}
