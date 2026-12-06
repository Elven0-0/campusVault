import { TimetableSlot } from '../types';

/**
 * CSE(IT) — Section AO1 Weekly Timetable
 * Note: Replace slot timings/rooms below with exact values from your official AO1 timetable image.
 */
export const TIMETABLE_SECTION = 'CSE(IT) — Section AO1';

export const TIMETABLE_DAYS: Array<TimetableSlot['day']> = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
];

export const TIMETABLE_SLOTS: TimetableSlot[] = [
  // Monday
  { id: 'mon-1', day: 'Monday', startTime: '08:00', endTime: '08:50', subjectCode: '26MAB1001T', subjectName: 'Calculus and Linear Algebra', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of Mathematics' },
  { id: 'mon-2', day: 'Monday', startTime: '08:50', endTime: '09:40', subjectCode: '26EEE1001T', subjectName: 'Electrical and Electronics Engineering', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of EEE' },
  { id: 'mon-3', day: 'Monday', startTime: '09:45', endTime: '10:35', subjectCode: '26CSE1002J', subjectName: 'Programming for Problem Solving', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of CTech' },
  { id: 'mon-4', day: 'Monday', startTime: '10:40', endTime: '12:20', subjectCode: '26CSE1002J', subjectName: 'Programming for Problem Solving', room: 'UB-712 Lab', type: 'Lab', faculty: 'PPS Lab Batch AO1' },
  { id: 'mon-5', day: 'Monday', startTime: '13:25', endTime: '14:15', subjectCode: '26PYB1001J', subjectName: 'Stat and Quant Computational Intelligence', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of Physics & Nano' },

  // Tuesday
  { id: 'tue-1', day: 'Tuesday', startTime: '08:00', endTime: '08:50', subjectCode: '26PYB1001J', subjectName: 'Stat and Quant Computational Intelligence', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of Physics & Nano' },
  { id: 'tue-2', day: 'Tuesday', startTime: '08:50', endTime: '09:40', subjectCode: '26MAB1001T', subjectName: 'Calculus and Linear Algebra', room: 'TP-401', type: 'Tutorial', faculty: 'Dept. of Mathematics' },
  { id: 'tue-3', day: 'Tuesday', startTime: '09:45', endTime: '11:25', subjectCode: '26EEE1001T', subjectName: 'Electrical and Electronics Engineering', room: 'ESB-204 Lab', type: 'Lab', faculty: 'EEE Lab Batch AO1' },
  { id: 'tue-4', day: 'Tuesday', startTime: '12:30', endTime: '13:20', subjectCode: '26CSE1002J', subjectName: 'Programming for Problem Solving', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of CTech' },

  // Wednesday
  { id: 'wed-1', day: 'Wednesday', startTime: '08:00', endTime: '08:50', subjectCode: '26EEE1001T', subjectName: 'Electrical and Electronics Engineering', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of EEE' },
  { id: 'wed-2', day: 'Wednesday', startTime: '08:50', endTime: '09:40', subjectCode: '26CSE1002J', subjectName: 'Programming for Problem Solving', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of CTech' },
  { id: 'wed-3', day: 'Wednesday', startTime: '09:45', endTime: '10:35', subjectCode: '26MAB1001T', subjectName: 'Calculus and Linear Algebra', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of Mathematics' },
  { id: 'wed-4', day: 'Wednesday', startTime: '11:35', endTime: '13:15', subjectCode: '26PYB1001J', subjectName: 'Stat and Quant Computational Intelligence', room: 'UB-305 Lab', type: 'Lab', faculty: 'SQCI Lab Batch AO1' },

  // Thursday
  { id: 'thu-1', day: 'Thursday', startTime: '08:00', endTime: '08:50', subjectCode: '26CSE1002J', subjectName: 'Programming for Problem Solving', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of CTech' },
  { id: 'thu-2', day: 'Thursday', startTime: '08:50', endTime: '09:40', subjectCode: '26PYB1001J', subjectName: 'Stat and Quant Computational Intelligence', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of Physics & Nano' },
  { id: 'thu-3', day: 'Thursday', startTime: '09:45', endTime: '10:35', subjectCode: '26EEE1001T', subjectName: 'Electrical and Electronics Engineering', room: 'TP-401', type: 'Tutorial', faculty: 'Dept. of EEE' },
  { id: 'thu-4', day: 'Thursday', startTime: '12:30', endTime: '13:20', subjectCode: '26MAB1001T', subjectName: 'Calculus and Linear Algebra', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of Mathematics' },

  // Friday
  { id: 'fri-1', day: 'Friday', startTime: '08:00', endTime: '08:50', subjectCode: '26MAB1001T', subjectName: 'Calculus and Linear Algebra', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of Mathematics' },
  { id: 'fri-2', day: 'Friday', startTime: '08:50', endTime: '09:40', subjectCode: '26EEE1001T', subjectName: 'Electrical and Electronics Engineering', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of EEE' },
  { id: 'fri-3', day: 'Friday', startTime: '09:45', endTime: '10:35', subjectCode: '26PYB1001J', subjectName: 'Stat and Quant Computational Intelligence', room: 'TP-401', type: 'Lecture', faculty: 'Dept. of Physics & Nano' },
  { id: 'fri-4', day: 'Friday', startTime: '10:40', endTime: '12:20', subjectCode: '26CSE1002J', subjectName: 'Programming for Problem Solving', room: 'UB-712 Lab', type: 'Lab', faculty: 'eLab Session AO1' },
];
