import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Plus,
  RotateCcw,
  Trash2,
  ArrowUpRight,
  Target,
  Calendar,
} from 'lucide-react';
import { AcademicResource, ExamCountdownItem, MasteryLevel } from '../types';
import { SUBJECTS } from '../data/resources';
import { getDefaultExamCountdowns, SUBJECT_SYLLABI } from '../data/studyData';

interface ExamPrepViewProps {
  resources: AcademicResource[];
  onOpenResource: (resource: AcademicResource) => void;
  onFilterBySubject: (subjectCode: string, keyword?: string) => void;
}

const MASTERY_KEY = 'campusvault_syllabus_mastery_v1';
const EXAMS_KEY = 'campusvault_exam_countdowns_v1';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export const ExamPrepView: React.FC<ExamPrepViewProps> = ({
  resources,
  onOpenResource,
  onFilterBySubject,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>(SUBJECTS[2].code); // Default to CLA (most PYQs)
  const [mastery, setMastery] = useState<Record<string, MasteryLevel>>(() => loadJson(MASTERY_KEY, {}));
  const [exams, setExams] = useState<ExamCountdownItem[]>(() =>
    loadJson(EXAMS_KEY, getDefaultExamCountdowns())
  );
  const [onlyHighYield, setOnlyHighYield] = useState(false);

  // Add exam form state
  const [addingExam, setAddingExam] = useState(false);
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState(SUBJECTS[0].code);
  const [examType, setExamType] = useState<ExamCountdownItem['examType']>('End-Semester');
  const [examDate, setExamDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });

  useEffect(() => {
    try {
      localStorage.setItem(MASTERY_KEY, JSON.stringify(mastery));
    } catch {
      // ignore storage errors
    }
  }, [mastery]);

  useEffect(() => {
    try {
      localStorage.setItem(EXAMS_KEY, JSON.stringify(exams));
    } catch {
      // ignore storage errors
    }
  }, [exams]);

  const currentSyllabus = useMemo(
    () => SUBJECT_SYLLABI.find((s) => s.subjectCode === selectedSubject) || SUBJECT_SYLLABI[0],
    [selectedSubject]
  );

  const currentSubjectMeta = useMemo(
    () => SUBJECTS.find((s) => s.code === selectedSubject) || SUBJECTS[0],
    [selectedSubject]
  );

  const subjectPyqs = useMemo(
    () =>
      resources.filter(
        (r) => r.subjectCode === selectedSubject && r.category === 'Question Paper'
      ),
    [resources, selectedSubject]
  );

  const getMatchingPapers = (keywords: string[]) => {
    const lowerKeys = keywords.map((k) => k.toLowerCase());
    return subjectPyqs.filter((paper) => {
      const hay = `${paper.title} ${paper.description} ${paper.topics.join(' ')}`.toLowerCase();
      return lowerKeys.some((kw) => hay.includes(kw));
    });
  };

  const cycleMastery = (topicId: string) => {
    setMastery((prev) => {
      const current = prev[topicId] || 'not-started';
      const next: MasteryLevel =
        current === 'not-started' ? 'review' : current === 'review' ? 'mastered' : 'not-started';
      return { ...prev, [topicId]: next };
    });
  };

  const setTopicMastery = (topicId: string, level: MasteryLevel) => {
    setMastery((prev) => ({ ...prev, [topicId]: level }));
  };

  const subjectStats = useMemo(() => {
    const allTopics = currentSyllabus.units.flatMap((u) => u.topics);
    const masteredCount = allTopics.filter((t) => mastery[t.id] === 'mastered').length;
    const reviewCount = allTopics.filter((t) => mastery[t.id] === 'review').length;
    const remainingCount = allTopics.length - masteredCount;
    const percent = allTopics.length ? Math.round((masteredCount / allTopics.length) * 100) : 0;
    return { total: allTopics.length, masteredCount, reviewCount, remainingCount, percent };
  }, [currentSyllabus, mastery]);

  const sortedExams = useMemo(
    () => [...exams].sort((a, b) => a.date.localeCompare(b.date)),
    [exams]
  );

  const nearestSubjectExam = useMemo(
    () =>
      sortedExams.find(
        (e) => e.subjectCode === selectedSubject && getDaysUntil(e.date) >= 0
      ),
    [sortedExams, selectedSubject]
  );

  const recommendedDailyPace = useMemo(() => {
    if (!nearestSubjectExam) return null;
    const days = Math.max(1, getDaysUntil(nearestSubjectExam.date));
    return Math.max(1, Math.ceil(subjectStats.remainingCount / days));
  }, [nearestSubjectExam, subjectStats.remainingCount]);

  // Day-by-Day Backlog Plan distributing unmastered topics evenly across remaining days
  const backlogSchedule = useMemo(() => {
    const remainingTopics = currentSyllabus.units.flatMap((u) =>
      u.topics
        .filter((t) => mastery[t.id] !== 'mastered')
        .map((t) => ({ unit: u.unitNumber, title: t.title, weightage: t.weightage }))
    );
    if (remainingTopics.length === 0) return [];
    const availableDays = nearestSubjectExam
      ? Math.max(1, Math.min(14, getDaysUntil(nearestSubjectExam.date)))
      : Math.min(7, remainingTopics.length);
    const totalDays = Math.min(availableDays, remainingTopics.length);
    const perDay = Math.ceil(remainingTopics.length / totalDays);
    const plan: Array<{ dayIndex: number; dateLabel: string; topics: typeof remainingTopics }> = [];
    for (let d = 0; d < totalDays; d++) {
      const slice = remainingTopics.slice(d * perDay, (d + 1) * perDay);
      if (slice.length === 0) break;
      const dt = new Date();
      dt.setDate(dt.getDate() + d);
      const dateLabel = dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      plan.push({ dayIndex: d + 1, dateLabel, topics: slice });
    }
    return plan;
  }, [currentSyllabus, mastery, nearestSubjectExam]);

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || !examDate) return;
    const item: ExamCountdownItem = {
      id: `exam-${Date.now()}`,
      title: examTitle.trim(),
      subjectCode: examSubject,
      date: examDate,
      examType,
    };
    setExams((prev) => [...prev, item]);
    setExamTitle('');
    setAddingExam(false);
  };

  const removeExam = (id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header & Subject Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Exam Prep &amp; PYQ Topic Tracker
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Free unit-by-unit syllabus checklist automatically cross-referenced with past SRM question papers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {SUBJECTS.map((sub) => (
            <button
              key={sub.code}
              onClick={() => setSelectedSubject(sub.code)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedSubject === sub.code
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {sub.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl p-4 glass-card">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Syllabus Readiness</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {subjectStats.percent}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {subjectStats.masteredCount}/{subjectStats.total} topics
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${subjectStats.percent}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl p-4 glass-card">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Flagged for Review</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
              {subjectStats.reviewCount}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">in progress</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 truncate">
            {currentSubjectMeta.code} · {currentSubjectMeta.shortName}
          </p>
        </div>

        <div className="rounded-2xl p-4 glass-card">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Mapped Past Papers</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
              {subjectPyqs.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">PYQs analyzed</span>
          </div>
          <button
            onClick={() => onFilterBySubject(selectedSubject)}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
          >
            Open subject files <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="rounded-2xl p-4 glass-card">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily Revision Pace</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {subjectStats.remainingCount === 0
                ? 'Done'
                : recommendedDailyPace
                ? `${recommendedDailyPace}/day`
                : `${subjectStats.remainingCount} left`}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 truncate">
            {nearestSubjectExam
              ? `${getDaysUntil(nearestSubjectExam.date)}d to ${nearestSubjectExam.title}`
              : 'Add an exam date to pace'}
          </p>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Unit-by-Unit Checklist + PYQ Frequency */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {currentSubjectMeta.code} · {currentSubjectMeta.name}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setOnlyHighYield((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  onlyHighYield
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                {onlyHighYield ? 'Showing High-Yield Only' : 'Filter High-Yield Topics'}
              </button>
              <button
                onClick={() => {
                  const unitTopicIds = new Set(
                    currentSyllabus.units.flatMap((u) => u.topics.map((t) => t.id))
                  );
                  setMastery((prev) => {
                    const next = { ...prev };
                    unitTopicIds.forEach((id) => delete next[id]);
                    return next;
                  });
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Subject
              </button>
            </div>
          </div>

          {currentSyllabus.units.map((unit) => {
            const visibleTopics = onlyHighYield
              ? unit.topics.filter((t) => t.weightage === 'High')
              : unit.topics;
            if (visibleTopics.length === 0) return null;

            const unitMastered = unit.topics.filter((t) => mastery[t.id] === 'mastered').length;

            return (
              <section key={unit.unitNumber} className="rounded-2xl glass-card overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Unit {unit.unitNumber}. {unit.title}
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {unitMastered}/{unit.topics.length} mastered
                  </span>
                </div>

                <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                  {visibleTopics.map((topic) => {
                    const status = mastery[topic.id] || 'not-started';
                    const matchedPapers = getMatchingPapers(topic.keywords);

                    return (
                      <div
                        key={topic.id}
                        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <button
                            onClick={() => cycleMastery(topic.id)}
                            className="mt-0.5 shrink-0 text-slate-400 hover:text-indigo-500 transition-colors"
                            aria-label={`Toggle mastery for ${topic.title}`}
                          >
                            {status === 'mastered' ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : status === 'review' ? (
                              <Clock className="w-5 h-5 text-amber-500" />
                            ) : (
                              <Circle className="w-5 h-5" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold leading-snug ${
                                status === 'mastered'
                                  ? 'text-slate-400 dark:text-slate-500 line-through'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {topic.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                              <span
                                className={
                                  topic.weightage === 'High'
                                    ? 'font-semibold text-amber-600 dark:text-amber-400'
                                    : ''
                                }
                              >
                                {topic.weightage} Priority
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {matchedPapers.length > 0
                                  ? `Tested in ${matchedPapers.length} past paper${matchedPapers.length === 1 ? '' : 's'}`
                                  : 'Syllabus core topic'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 sm:shrink-0 pl-8 sm:pl-0">
                          <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            {(['not-started', 'review', 'mastered'] as MasteryLevel[]).map((lvl) => (
                              <button
                                key={lvl}
                                onClick={() => setTopicMastery(topic.id, lvl)}
                                className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                                  status === lvl
                                    ? lvl === 'mastered'
                                      ? 'bg-emerald-600 text-white'
                                      : lvl === 'review'
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-slate-700 text-white'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                              >
                                {lvl === 'not-started' ? 'Todo' : lvl === 'review' ? 'Review' : 'Done'}
                              </button>
                            ))}
                          </div>

                          {matchedPapers.length > 0 && (
                            <button
                              onClick={() => onOpenResource(matchedPapers[0])}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors whitespace-nowrap"
                              title={`Open ${matchedPapers[0].fileName}`}
                            >
                              Open PYQ
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Right: Exam Countdown Planner */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl p-5 glass-card space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Exam Countdowns</h3>
              </div>
              <button
                onClick={() => setAddingExam((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" /> Add Date
              </button>
            </div>

            {addingExam && (
              <form
                onSubmit={handleAddExam}
                className="space-y-2.5 pb-4 border-b border-slate-200 dark:border-slate-800"
              >
                <input
                  type="text"
                  required
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="Exam name (e.g. CLA End-Sem)"
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={examSubject}
                    onChange={(e) => setExamSubject(e.target.value)}
                    className="px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.shortName} ({s.code})
                      </option>
                    ))}
                  </select>
                  <select
                    value={examType}
                    onChange={(e) =>
                      setExamType(e.target.value as ExamCountdownItem['examType'])
                    }
                    className="px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="CT-1">CT-1</option>
                    <option value="CT-2">CT-2</option>
                    <option value="Model Exam">Model Exam</option>
                    <option value="Lab Practical">Lab Practical</option>
                    <option value="End-Semester">End-Semester</option>
                  </select>
                </div>
                <input
                  type="date"
                  required
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
                  >
                    Save Countdown
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingExam(false)}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {sortedExams.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                No exams scheduled yet. Add your CT or End-Sem dates to compute daily study targets.
              </p>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {sortedExams.map((exam) => {
                  const daysLeft = getDaysUntil(exam.date);
                  const urgencyText =
                    daysLeft < 0
                      ? 'Completed'
                      : daysLeft === 0
                      ? 'Today'
                      : `${daysLeft}d left`;

                  return (
                    <div key={exam.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <button
                        onClick={() => setSelectedSubject(exam.subjectCode)}
                        className="text-left min-w-0 flex-1 group"
                      >
                        <div className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors truncate">
                          {exam.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {exam.subjectCode} · {exam.examType} · {exam.date}
                        </div>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-xs font-mono font-bold tabular-nums ${
                            daysLeft < 0
                              ? 'text-slate-400'
                              : daysLeft <= 7
                              ? 'text-rose-600 dark:text-rose-400'
                              : daysLeft <= 15
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {urgencyText}
                        </span>
                        <button
                          onClick={() => removeExam(exam.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                          aria-label={`Delete ${exam.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Day-by-Day Backlog Plan */}
          <div className="rounded-2xl p-5 glass-card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Day-by-Day Backlog Plan
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                {subjectStats.remainingCount} left
              </span>
            </div>

            {backlogSchedule.length === 0 ? (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                All {currentSubjectMeta.shortName} topics are mastered! Ready for timed PYQ practice.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {backlogSchedule.map((day) => (
                  <div
                    key={day.dayIndex}
                    className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-indigo-600 dark:text-cyan-400">
                        Day {day.dayIndex} · {day.dateLabel}
                      </span>
                      <span className="text-slate-500">{day.topics.length} topic{day.topics.length > 1 ? 's' : ''}</span>
                    </div>
                    <ul className="space-y-1">
                      {day.topics.map((t, idx) => (
                        <li key={idx} className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                          <span className="font-mono text-[10px] text-slate-400 mr-1.5">U{t.unit}</span>
                          {t.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
