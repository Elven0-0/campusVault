import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  GraduationCap,
  Percent,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { SUBJECTS } from '../data/resources';
import { calculateAttendanceProjection } from '../services/srmAcademicService';

type CalcTab = 'endsem' | 'gpa' | 'attendance';

interface GpaCourseRow {
  id: string;
  name: string;
  credits: number;
  grade: SRMGrade;
}

type SRMGrade = 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'F';

const SRM_GRADE_POINTS: Record<SRMGrade, number> = {
  O: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  C: 5,
  F: 0,
};

const SRM_GRADE_THRESHOLDS: Array<{
  grade: SRMGrade;
  minTotal: number;
  points: number;
  label: string;
}> = [
  { grade: 'O', minTotal: 91, points: 10, label: 'Outstanding' },
  { grade: 'A+', minTotal: 81, points: 9, label: 'Excellent' },
  { grade: 'A', minTotal: 71, points: 8, label: 'Very Good' },
  { grade: 'B+', minTotal: 61, points: 7, label: 'Good' },
  { grade: 'B', minTotal: 56, points: 6, label: 'Above Average' },
  { grade: 'C', minTotal: 50, points: 5, label: 'Average / Pass' },
];

interface LocalAttendanceRow {
  id: string;
  code: string;
  name: string;
  attended: number;
  total: number;
}

const ATTENDANCE_STORAGE_KEY = 'campusvault_manual_attendance_v1';
const GPA_STORAGE_KEY = 'campusvault_gpa_courses_v1';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const DEFAULT_GPA_COURSES: GpaCourseRow[] = SUBJECTS.map((s) => ({
  id: s.code,
  name: `${s.code} · ${s.shortName}`,
  credits: s.credits,
  grade: 'A+',
}));

const DEFAULT_ATTENDANCE_ROWS: LocalAttendanceRow[] = SUBJECTS.map((s) => ({
  id: s.code,
  code: s.code,
  name: s.name,
  attended: 18,
  total: 22,
}));

export const CalculatorsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CalcTab>('endsem');

  // 1. End-Sem Grade Predictor state (60 internal + 40 scaled from 75 external)
  const [internalWeight, setInternalWeight] = useState<60 | 50>(60);
  const [internalMarks, setInternalMarks] = useState<number>(48);
  const [externalMaxRaw, setExternalMaxRaw] = useState<number>(75);

  // 2. SGPA / CGPA state
  const [courses, setCourses] = useState<GpaCourseRow[]>(() =>
    loadStored(GPA_STORAGE_KEY, DEFAULT_GPA_COURSES)
  );
  const [prevCgpa, setPrevCgpa] = useState<string>('8.50');
  const [prevCredits, setPrevCredits] = useState<string>('0');
  const [targetCgpa, setTargetCgpa] = useState<string>('9.00');

  // 3. Offline Manual Attendance state (Zero external API)
  const [attendanceRows, setAttendanceRows] = useState<LocalAttendanceRow[]>(() =>
    loadStored(ATTENDANCE_STORAGE_KEY, DEFAULT_ATTENDANCE_ROWS)
  );
  const [targetPercent, setTargetPercent] = useState<number>(75);

  useEffect(() => {
    try {
      localStorage.setItem(GPA_STORAGE_KEY, JSON.stringify(courses));
    } catch {
      // ignore
    }
  }, [courses]);

  useEffect(() => {
    try {
      localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(attendanceRows));
    } catch {
      // ignore
    }
  }, [attendanceRows]);

  const externalWeight = 100 - internalWeight;
  const clampedInternal = Math.min(Math.max(internalMarks, 0), internalWeight);

  // SGPA & CGPA Calculations
  const gpaSummary = useMemo(() => {
    const totalCredits = courses.reduce((sum, c) => sum + Math.max(0, c.credits), 0);
    const totalPoints = courses.reduce(
      (sum, c) => sum + Math.max(0, c.credits) * SRM_GRADE_POINTS[c.grade],
      0
    );
    const sgpa = totalCredits > 0 ? totalPoints / totalCredits : 0;

    const priorC = Math.max(0, Number(prevCredits) || 0);
    const priorG = Math.min(10, Math.max(0, Number(prevCgpa) || 0));
    const combinedCredits = priorC + totalCredits;
    const projectedCgpa =
      combinedCredits > 0 ? (priorG * priorC + totalPoints) / combinedCredits : sgpa;

    const desiredG = Math.min(10, Math.max(0, Number(targetCgpa) || 0));
    const neededSgpa =
      totalCredits > 0 ? (desiredG * combinedCredits - priorG * priorC) / totalCredits : 0;

    return { totalCredits, sgpa, projectedCgpa, neededSgpa };
  }, [courses, prevCgpa, prevCredits, targetCgpa]);

  const addCourseRow = () => {
    setCourses((prev) => [
      ...prev,
      {
        id: `course-${Date.now()}`,
        name: `Course ${prev.length + 1}`,
        credits: 3,
        grade: 'A',
      },
    ]);
  };

  const overallAttendance = useMemo(() => {
    const attended = attendanceRows.reduce((s, r) => s + r.attended, 0);
    const total = attendanceRows.reduce((s, r) => s + r.total, 0);
    return {
      attended,
      total,
      percent: total > 0 ? (attended / total) * 100 : 100,
    };
  }, [attendanceRows]);

  const adjustAttendance = (id: string, deltaAttended: number, deltaTotal: number) => {
    setAttendanceRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const nextTotal = Math.max(0, row.total + deltaTotal);
        const nextAttended = Math.min(nextTotal, Math.max(0, row.attended + deltaAttended));
        return { ...row, attended: nextAttended, total: nextTotal };
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            SRM Grade, GPA &amp; Attendance Lab
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Calculate required End-Sem marks, simulate SRM 10-point CGPA, and track your 75% attendance margin locally.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('endsem')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'endsem'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" /> End-Sem Predictor
          </button>
          <button
            onClick={() => setActiveTab('gpa')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'gpa'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" /> SGPA &amp; CGPA
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'attendance'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Percent className="w-3.5 h-3.5" /> 75% Margin
          </button>
        </div>
      </div>

      {/* TAB 1: End-Sem Marks Predictor */}
      {activeTab === 'endsem' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-2xl p-5 glass-card space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Your Internal Marks Setup
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                See the exact End-Sem exam score needed to secure each SRM grade.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Course Weightage Split
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setInternalWeight(60);
                    setInternalMarks((m) => Math.min(m, 60));
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    internalWeight === 60
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  60 Internal / 40 External
                </button>
                <button
                  onClick={() => {
                    setInternalWeight(50);
                    setInternalMarks((m) => Math.min(m, 50));
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    internalWeight === 50
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  50 Internal / 50 External
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Internal Marks Scored
                </label>
                <span className="font-mono font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {clampedInternal} / {internalWeight}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={internalWeight}
                step={0.5}
                value={clampedInternal}
                onChange={(e) => setInternalMarks(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <input
                type="number"
                min={0}
                max={internalWeight}
                step={0.5}
                value={clampedInternal}
                onChange={(e) => setInternalMarks(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl text-sm font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                End-Semester Paper Total Marks
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[75, 100].map((rawMax) => (
                  <button
                    key={rawMax}
                    onClick={() => setExternalMaxRaw(rawMax)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors tabular-nums ${
                      externalMaxRaw === rawMax
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Out of {rawMax} Marks
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Required End-Semester Score by Grade
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Max possible total: {(clampedInternal + externalWeight).toFixed(1)}/100
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/80 dark:bg-slate-900/70 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Grade</th>
                    <th className="px-4 py-3 font-semibold text-right">Target /100</th>
                    <th className="px-4 py-3 font-semibold text-right">Need /{externalMaxRaw}</th>
                    <th className="px-5 py-3 font-semibold text-right">Feasibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                  {SRM_GRADE_THRESHOLDS.map((tier) => {
                    const neededScaled = Math.max(0, tier.minTotal - clampedInternal);
                    const neededRaw = (neededScaled / externalWeight) * externalMaxRaw;
                    const impossible = neededScaled > externalWeight;
                    const easy = !impossible && neededRaw <= externalMaxRaw * 0.65;

                    return (
                      <tr key={tier.grade} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="px-5 py-3.5">
                          <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                            {tier.grade}
                          </span>
                          <span className="ml-2 text-slate-500 dark:text-slate-400">
                            {tier.label} · {tier.points} pts
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {tier.minTotal}+
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                          {impossible ? '—' : `${Math.ceil(neededRaw)} / ${externalMaxRaw}`}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {impossible ? (
                            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                              <XCircle className="w-3.5 h-3.5" /> Out of reach
                            </span>
                          ) : easy ? (
                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Achievable
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                              <AlertTriangle className="w-3.5 h-3.5" /> High target
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SGPA & Target CGPA Simulator */}
      {activeTab === 'gpa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-2xl glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Semester Course Grades (SRM 10-Point Scale)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Total Credits: <span className="font-mono tabular-nums">{gpaSummary.totalCredits}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCourses(DEFAULT_GPA_COURSES)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
                <button
                  onClick={addCourseRow}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Subject
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="px-5 py-3 flex flex-wrap sm:flex-nowrap items-center gap-3"
                >
                  <input
                    type="text"
                    value={course.name}
                    onChange={(e) =>
                      setCourses((prev) =>
                        prev.map((c) => (c.id === course.id ? { ...c, name: e.target.value } : c))
                      )
                    }
                    className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  />
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] text-slate-500">Credits</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={course.credits}
                      onChange={(e) =>
                        setCourses((prev) =>
                          prev.map((c) =>
                            c.id === course.id ? { ...c, credits: Number(e.target.value) } : c
                          )
                        )
                      }
                      className="w-16 px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <select
                    value={course.grade}
                    onChange={(e) =>
                      setCourses((prev) =>
                        prev.map((c) =>
                          c.id === course.id ? { ...c, grade: e.target.value as SRMGrade } : c
                        )
                      )
                    }
                    className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  >
                    {(Object.keys(SRM_GRADE_POINTS) as SRMGrade[]).map((g) => (
                      <option key={g} value={g}>
                        {g} ({SRM_GRADE_POINTS[g]})
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => setCourses((prev) => prev.filter((c) => c.id !== course.id))}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                    aria-label={`Remove ${course.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl p-5 glass-card space-y-4">
              <div className="grid grid-cols-2 gap-3 pb-4 border-b border-slate-200/70 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Semester SGPA</div>
                  <div className="text-3xl font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400 mt-1">
                    {gpaSummary.sgpa.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Projected CGPA</div>
                  <div className="text-3xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
                    {gpaSummary.projectedCgpa.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Target CGPA Reverse Simulator
                </h4>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-500 dark:text-slate-400">Prior CGPA</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      value={prevCgpa}
                      onChange={(e) => setPrevCgpa(e.target.value)}
                      className="mt-1 w-full px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 dark:text-slate-400">Completed Credits</label>
                    <input
                      type="number"
                      min="0"
                      value={prevCredits}
                      onChange={(e) => setPrevCredits(e.target.value)}
                      className="mt-1 w-full px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-slate-400">Target Overall CGPA</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="10"
                    value={targetCgpa}
                    onChange={(e) => setTargetCgpa(e.target.value)}
                    className="mt-1 w-full px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Required SGPA this semester: </span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      gpaSummary.neededSgpa > 10
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    {gpaSummary.neededSgpa > 10
                      ? `${gpaSummary.neededSgpa.toFixed(2)} (Exceeds 10.0)`
                      : Math.max(0, gpaSummary.neededSgpa).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Local Offline 75% Attendance Margin Calculator */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <div className="rounded-2xl p-4 glass-card flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Overall Average</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {overallAttendance.percent.toFixed(1)}%
                </div>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {overallAttendance.attended} attended of {overallAttendance.total} total hours · Saved locally on this device
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Target %
              </label>
              <input
                type="number"
                min={50}
                max={95}
                value={targetPercent}
                onChange={(e) => setTargetPercent(Math.min(95, Math.max(50, Number(e.target.value) || 75)))}
                className="w-16 px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {attendanceRows.map((row) => {
              const proj = calculateAttendanceProjection(row.attended, row.total, targetPercent);
              const isSafe = proj.status === 'safe';

              return (
                <div key={row.id} className="rounded-2xl p-5 glass-card space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                        {row.code}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {row.name}
                      </h4>
                    </div>
                    <div
                      className={`text-xl font-bold font-mono tabular-nums ${
                        isSafe
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {proj.currentPercent.toFixed(1)}%
                    </div>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isSafe ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.min(100, proj.currentPercent)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span
                      className={`font-semibold ${
                        isSafe
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isSafe
                        ? proj.classesSkippable > 0
                          ? `Safe · Can miss ${proj.classesSkippable} next class${proj.classesSkippable === 1 ? '' : 'es'}`
                          : 'On the border · Attend next class'
                        : `Deficit · Attend next ${proj.classesNeeded} class${proj.classesNeeded === 1 ? '' : 'es'} straight`}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {row.attended}/{row.total} hrs
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={row.total}
                        value={row.attended}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          setAttendanceRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id
                                ? { ...r, attended: Math.min(val, r.total) }
                                : r
                            )
                          );
                        }}
                        aria-label={`${row.code} attended hours`}
                        className="w-16 px-2 py-1 rounded-lg text-xs font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                      />
                      <span className="text-xs text-slate-400">/</span>
                      <input
                        type="number"
                        min={0}
                        value={row.total}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          setAttendanceRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id
                                ? { ...r, total: val, attended: Math.min(r.attended, val) }
                                : r
                            )
                          );
                        }}
                        aria-label={`${row.code} total hours`}
                        className="w-16 px-2 py-1 rounded-lg text-xs font-mono tabular-nums bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => adjustAttendance(row.id, 1, 1)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/25 whitespace-nowrap"
                      >
                        +1 Present
                      </button>
                      <button
                        onClick={() => adjustAttendance(row.id, 0, 1)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600/15 text-rose-700 dark:text-rose-300 hover:bg-rose-600/25 whitespace-nowrap"
                      >
                        +1 Missed
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
