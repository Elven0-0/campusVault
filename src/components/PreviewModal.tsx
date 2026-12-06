import React, { useEffect, useState } from 'react';
import {
  X,
  Download,
  Sparkles,
  BrainCircuit,
  CheckCircle2,
  Bookmark,
  Share2,
  FileText,
  ChevronDown,
  ChevronUp,
  Loader2,
  StickyNote,
  Columns2,
} from 'lucide-react';
import { AcademicResource, PracticeQuestion } from '../types';
import { generatePracticeQuestions, summarizeStudyMaterial } from '../services/geminiStudyService';

interface PreviewModalProps {
  resource: AcademicResource | null;
  onClose: () => void;
  isRead: boolean;
  isBookmarked: boolean;
  onToggleRead: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onShare: (resource: AcademicResource) => void;
  onCompare?: (resource: AcademicResource) => void;
}

const DOC_NOTES_PREFIX = 'campusvault_doc_note_';

export const PreviewModal: React.FC<PreviewModalProps> = ({
  resource,
  onClose,
  isRead,
  isBookmarked,
  onToggleRead,
  onToggleBookmark,
  onShare,
  onCompare,
}) => {
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [takeaways, setTakeaways] = useState<string[] | null>(null);
  const [summaryNotice, setSummaryNotice] = useState<string | null>(null);

  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questions, setQuestions] = useState<PracticeQuestion[] | null>(null);
  const [questionsNotice, setQuestionsNotice] = useState<string | null>(null);
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [personalNote, setPersonalNote] = useState('');

  useEffect(() => {
    if (!resource) return;
    setTakeaways(null);
    setSummaryNotice(null);
    setQuestions(null);
    setQuestionsNotice(null);
    setOpenHints({});
    try {
      setPersonalNote(localStorage.getItem(`${DOC_NOTES_PREFIX}${resource.id}`) || '');
    } catch {
      setPersonalNote('');
    }
  }, [resource]);

  if (!resource) return null;

  const handleNoteChange = (val: string) => {
    setPersonalNote(val);
    try {
      localStorage.setItem(`${DOC_NOTES_PREFIX}${resource.id}`, val);
    } catch {
      // ignore storage errors
    }
  };

  const handleSummarize = async () => {
    setSummaryLoading(true);
    const res = await summarizeStudyMaterial(resource);
    setTakeaways(res.takeaways);
    setSummaryNotice(res.notice || null);
    setSummaryLoading(false);
  };

  const handlePracticeQuestions = async () => {
    setQuestionsLoading(true);
    const res = await generatePracticeQuestions(resource);
    setQuestions(res.questions);
    setQuestionsNotice(res.notice || null);
    setOpenHints({});
    setQuestionsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-6">
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {resource.subjectCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {resource.examType} ({resource.year})
              </span>
              {resource.syllabusStatus && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={resource.syllabusStatus === 'Current' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600 dark:text-amber-400 font-semibold'}>
                    {resource.syllabusStatus}
                  </span>
                </>
              )}
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate">{resource.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {resource.subjectName} · {resource.fileName}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onCompare && (
              <button
                onClick={() => onCompare(resource)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Columns2 className="w-4 h-4" /> Compare
              </button>
            )}
            <button
              onClick={() => onToggleRead(resource.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition whitespace-nowrap ${
                isRead
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isRead ? 'Read' : 'Mark Read'}
            </button>
            <button
              onClick={() => onToggleBookmark(resource.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition whitespace-nowrap ${
                isBookmarked
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              {isBookmarked ? 'Saved' : 'Save'}
            </button>
            <button
              onClick={() => onShare(resource)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Copy Share Link"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <a
              href={resource.fileUrl}
              download={resource.fileName}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Download
            </a>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* PDF Preview Pane */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 overflow-hidden h-[460px]">
              <iframe
                src={resource.fileUrl}
                title={resource.title}
                className="w-full h-full"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> {resource.fileName} ({resource.regulation})
              </span>
              <span>{resource.semester}</span>
            </div>
          </div>

          {/* Right Panel: AI Study Assistant + Personal Document Notes */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="rounded-xl p-4 bg-gradient-to-br from-indigo-500/10 via-violet-500/10 to-transparent border border-indigo-500/20">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-indigo-500" /> AI Study Assistant
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
                Generate bulleted key takeaways or similar SRM-style practice questions with step-by-step hints.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleSummarize}
                  disabled={summaryLoading}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white transition"
                >
                  {summaryLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Summarize
                </button>
                <button
                  onClick={handlePracticeQuestions}
                  disabled={questionsLoading}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white transition"
                >
                  {questionsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BrainCircuit className="w-3.5 h-3.5" />}
                  Practice Qs
                </button>
              </div>
            </div>

            {/* Personal Document Notes (Persisted per PDF) */}
            <div className="rounded-xl p-4 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <StickyNote className="w-3.5 h-3.5 text-amber-500" /> Personal Paper Notes
                </h5>
                <span className="text-[11px] text-slate-400">Auto-saved locally</span>
              </div>
              <textarea
                rows={4}
                value={personalNote}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder="Note repeated question numbers (e.g. Q11b repeats from 2023), tricky steps, or doubts to revise..."
                className="w-full p-2.5 rounded-lg text-xs leading-relaxed bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {takeaways && (
              <div className="rounded-xl p-4 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
                <h5 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-2">
                  Key Takeaways
                </h5>
                {summaryNotice && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 mb-2">{summaryNotice}</p>
                )}
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                  {takeaways.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            )}

            {questions && (
              <div className="rounded-xl p-4 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-3">
                <h5 className="text-xs font-bold text-violet-600 dark:text-violet-400">
                  Similar Practice Questions
                </h5>
                {questionsNotice && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400">{questionsNotice}</p>
                )}
                {questions.map((q, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-white dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-semibold text-slate-500">Q{idx + 1}</span>
                      <span className="text-[11px] font-semibold text-violet-600 dark:text-violet-400">
                        {q.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 dark:text-slate-100 mb-2">{q.question}</p>
                    <button
                      onClick={() => setOpenHints((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {openHints[idx] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      {openHints[idx] ? 'Hide Step-by-Step Hints' : 'Show Step-by-Step Hints'}
                    </button>
                    {openHints[idx] && (
                      <ol className="mt-2 space-y-1 text-[11px] text-slate-600 dark:text-slate-300 list-decimal pl-4">
                        {q.hints.map((h, hIdx) => (
                          <li key={hIdx}>{h}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

