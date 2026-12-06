import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Layers,
  Timer,
  FileText,
  Plus,
  Trash2,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Shuffle,
  Eye,
} from 'lucide-react';
import { AcademicResource, FlashcardItem } from '../types';
import { SUBJECTS } from '../data/resources';
import { INITIAL_FLASHCARDS } from '../data/studyData';

interface StudyArenaViewProps {
  resources: AcademicResource[];
  onOpenResource: (res: AcademicResource) => void;
}

type ArenaMode = 'flashcards' | 'exam-sim';

const CARDS_KEY = 'campusvault_custom_flashcards_v1';
const MASTERED_CARDS_KEY = 'campusvault_mastered_cards_v1';
const NOTES_KEY = 'campusvault_subject_scratchpad_v1';
const FOCUS_STATS_KEY = 'campusvault_focus_stats_v1';

interface FocusStats {
  sessionsCompleted: number;
  totalMinutes: number;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const TIMER_PRESETS = [
  { id: 'pomodoro', label: 'Pomodoro', minutes: 25 },
  { id: 'deep', label: 'Deep Focus', minutes: 50 },
  { id: 'ct', label: 'Cycle Test', minutes: 90 },
  { id: 'endsem', label: 'SRM End-Sem', minutes: 180 },
] as const;

function playCompletionTone() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // ignore audio block errors
  }
}

export const StudyArenaView: React.FC<StudyArenaViewProps> = ({ resources, onOpenResource }) => {
  const [mode, setMode] = useState<ArenaMode>('flashcards');

  // Flashcards State
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [customCards, setCustomCards] = useState<FlashcardItem[]>(() => loadJson(CARDS_KEY, []));
  const [masteredIds, setMasteredIds] = useState<string[]>(() => loadJson(MASTERED_CARDS_KEY, []));
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [creatingCard, setCreatingCard] = useState(false);
  const [newCardSubject, setNewCardSubject] = useState(SUBJECTS[0].code);
  const [newCardUnit, setNewCardUnit] = useState('Custom Note');
  const [newCardFront, setNewCardFront] = useState('');
  const [newCardBack, setNewCardBack] = useState('');
  const [newCardFormula, setNewCardFormula] = useState('');

  // Exam Simulator & Timer State
  const [presetMinutes, setPresetMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [focusStats, setFocusStats] = useState<FocusStats>(() =>
    loadJson(FOCUS_STATS_KEY, { sessionsCompleted: 0, totalMinutes: 0 })
  );
  const [selectedPaperId, setSelectedPaperId] = useState<string>(() => {
    const firstPyq = resources.find((r) => r.category === 'Question Paper');
    return firstPyq?.id || resources[0]?.id || '';
  });

  // Per-subject Scratchpad
  const [scratchSubject, setScratchSubject] = useState<string>(SUBJECTS[2].code);
  const [scratchpads, setScratchpads] = useState<Record<string, string>>(() =>
    loadJson(NOTES_KEY, {})
  );

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CARDS_KEY, JSON.stringify(customCards));
    } catch {
      // ignore
    }
  }, [customCards]);

  useEffect(() => {
    try {
      localStorage.setItem(MASTERED_CARDS_KEY, JSON.stringify(masteredIds));
    } catch {
      // ignore
    }
  }, [masteredIds]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(scratchpads));
    } catch {
      // ignore
    }
  }, [scratchpads]);

  useEffect(() => {
    try {
      localStorage.setItem(FOCUS_STATS_KEY, JSON.stringify(focusStats));
    } catch {
      // ignore
    }
  }, [focusStats]);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playCompletionTone();
          setFocusStats((stats) => ({
            sessionsCompleted: stats.sessionsCompleted + 1,
            totalMinutes: stats.totalMinutes + presetMinutes,
          }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [timerRunning, presetMinutes]);

  const allCards = useMemo(() => [...customCards, ...INITIAL_FLASHCARDS], [customCards]);

  const activeDeck = useMemo(() => {
    const filtered =
      subjectFilter === 'All'
        ? allCards
        : allCards.filter((c) => c.subjectCode === subjectFilter);
    if (shuffleSeed === 0) return filtered;
    const copy = [...filtered];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (i * 7 + shuffleSeed * 13) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [allCards, subjectFilter, shuffleSeed]);

  const safeIndex = activeDeck.length > 0 ? Math.min(cardIndex, activeDeck.length - 1) : 0;
  const currentCard = activeDeck[safeIndex] || null;

  const selectedPaper = useMemo(
    () => resources.find((r) => r.id === selectedPaperId) || resources[0] || null,
    [resources, selectedPaperId]
  );

  const selectPreset = (mins: number) => {
    setTimerRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const formatClock = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardFront.trim() || !newCardBack.trim()) return;
    const item: FlashcardItem = {
      id: `custom-fc-${Date.now()}`,
      subjectCode: newCardSubject,
      unit: newCardUnit.trim() || 'Custom',
      front: newCardFront.trim(),
      back: newCardBack.trim(),
      formula: newCardFormula.trim() || undefined,
      isCustom: true,
    };
    setCustomCards((prev) => [item, ...prev]);
    setNewCardFront('');
    setNewCardBack('');
    setNewCardFormula('');
    setCreatingCard(false);
    setSubjectFilter('All');
    setCardIndex(0);
    setFlipped(false);
  };

  const exportScratchpad = () => {
    const text = scratchpads[scratchSubject] || '';
    const blob = new Blob(
      [`# ${scratchSubject} Study Notes\n\n${text}`],
      { type: 'text/markdown;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${scratchSubject}_study_notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const masteredInDeck = activeDeck.filter((c) => masteredIds.includes(c.id)).length;

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Study Arena
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Active-recall formula flashcards and split-screen timed SRM exam simulation with saved notes.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setMode('flashcards')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'flashcards'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Formula Flashcards
          </button>
          <button
            onClick={() => setMode('exam-sim')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'exam-sim'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Timer className="w-3.5 h-3.5" /> Timed Exam &amp; Focus Mode
          </button>
        </div>
      </div>

      {/* MODE 1: Flashcards & Formula Bank */}
      {mode === 'flashcards' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            {/* Deck Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => {
                    setSubjectFilter('All');
                    setCardIndex(0);
                    setFlipped(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    subjectFilter === 'All'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  All ({allCards.length})
                </button>
                {SUBJECTS.map((s) => (
                  <button
                    key={s.code}
                    onClick={() => {
                      setSubjectFilter(s.code);
                      setCardIndex(0);
                      setFlipped(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      subjectFilter === s.code
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {s.shortName}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setShuffleSeed((s) => s + 1);
                    setCardIndex(0);
                    setFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Shuffle
                </button>
                <button
                  onClick={() => setCreatingCard((v) => !v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" /> New Card
                </button>
              </div>
            </div>

            {/* Add Custom Card Form */}
            {creatingCard && (
              <form onSubmit={handleCreateCard} className="rounded-2xl p-5 glass-card space-y-3">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Add Personal Formula / Concept Card
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={newCardSubject}
                    onChange={(e) => setNewCardSubject(e.target.value)}
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} · {s.shortName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newCardUnit}
                    onChange={(e) => setNewCardUnit(e.target.value)}
                    placeholder="Unit or topic label"
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={newCardFront}
                  onChange={(e) => setNewCardFront(e.target.value)}
                  placeholder="Question or prompt (front of card)"
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                />
                <textarea
                  rows={2}
                  required
                  value={newCardBack}
                  onChange={(e) => setNewCardBack(e.target.value)}
                  placeholder="Answer / explanation (back of card)"
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                />
                <input
                  type="text"
                  value={newCardFormula}
                  onChange={(e) => setNewCardFormula(e.target.value)}
                  placeholder="Optional key formula or code snippet"
                  className="w-full px-3 py-2 rounded-xl text-xs font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
                  >
                    Save Flashcard
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreatingCard(false)}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Active Flashcard Stage */}
            {currentCard ? (
              <div className="rounded-2xl p-6 sm:p-8 glass-card flex flex-col justify-between min-h-[300px]">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {currentCard.subjectCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentCard.unit}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span>
                      Card {safeIndex + 1} / {activeDeck.length}
                    </span>
                    {currentCard.isCustom && (
                      <button
                        onClick={() => {
                          setCustomCards((prev) => prev.filter((c) => c.id !== currentCard.id));
                          setCardIndex(0);
                          setFlipped(false);
                        }}
                        className="text-rose-500 hover:text-rose-400"
                        title="Delete custom card"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="my-6 text-left w-full py-6 px-2 rounded-xl hover:bg-slate-100/60 dark:hover:bg-slate-800/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <div className="text-xs font-semibold text-slate-400 mb-2">
                    {flipped ? 'Answer & Key Formula' : 'Prompt — click card to reveal answer'}
                  </div>
                  {!flipped ? (
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                      {currentCard.front}
                    </h3>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed">
                        {currentCard.back}
                      </p>
                      {currentCard.formula && (
                        <div className="p-3.5 rounded-xl bg-slate-950 text-indigo-300 font-mono text-xs sm:text-sm overflow-x-auto border border-slate-800">
                          {currentCard.formula}
                        </div>
                      )}
                    </div>
                  )}
                </button>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/70 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setCardIndex((i) => (i - 1 + activeDeck.length) % activeDeck.length);
                        setFlipped(false);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <button
                      onClick={() => {
                        setCardIndex((i) => (i + 1) % activeDeck.length);
                        setFlipped(false);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setFlipped((f) => !f)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {flipped ? 'Show Question' : 'Flip Card'}
                    </button>
                    <button
                      onClick={() => toggleMastered(currentCard.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                        masteredIds.includes(currentCard.id)
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {masteredIds.includes(currentCard.id) ? 'Mastered' : 'Mark Mastered'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl p-10 text-center glass-card text-sm text-slate-500">
                No flashcards in this subject yet. Click New Card to create one.
              </div>
            )}
          </div>

          {/* Right: Deck Progress & Subject Scratchpad */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl p-5 glass-card space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 dark:text-white">Deck Mastery</span>
                <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400 font-semibold">
                  {masteredInDeck}/{activeDeck.length}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${activeDeck.length ? (masteredInDeck / activeDeck.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pre-loaded with high-yield SRM formulas and C/Python fundamentals. Add your own revision cards anytime.
              </p>
            </div>

            <div className="rounded-2xl p-5 glass-card space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Subject Scratchpad
                </span>
                <button
                  onClick={exportScratchpad}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" /> Export .md
                </button>
              </div>
              <select
                value={scratchSubject}
                onChange={(e) => setScratchSubject(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                {SUBJECTS.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} · {s.shortName}
                  </option>
                ))}
              </select>
              <textarea
                rows={7}
                value={scratchpads[scratchSubject] || ''}
                onChange={(e) =>
                  setScratchpads((prev) => ({ ...prev, [scratchSubject]: e.target.value }))
                }
                placeholder="Write quick derivations, tricky PYQ patterns, or reminders — saved automatically on this device..."
                className="w-full p-3 rounded-xl text-xs leading-relaxed bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </aside>
        </div>
      )}

      {/* MODE 2: Timed SRM Exam Simulator & Split-Screen PDF Practice */}
      {mode === 'exam-sim' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Live Question Paper Viewport */}
          <div className="lg:col-span-8 rounded-2xl glass-card overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
                <select
                  value={selectedPaper?.id || ''}
                  onChange={(e) => setSelectedPaperId(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                >
                  {resources.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.subjectCode} · {r.title} ({r.fileName})
                    </option>
                  ))}
                </select>
              </div>
              {selectedPaper && (
                <button
                  onClick={() => onOpenResource(selectedPaper)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" /> Full Modal + AI
                </button>
              )}
            </div>

            {selectedPaper ? (
              <div className="h-[540px] bg-slate-100 dark:bg-slate-950">
                <iframe
                  src={selectedPaper.fileUrl}
                  title={selectedPaper.title}
                  className="w-full h-full"
                />
              </div>
            ) : (
              <div className="h-[400px] flex items-center justify-center text-xs text-slate-500">
                Select a document to practice under exam conditions.
              </div>
            )}
          </div>

          {/* Right: Exam Clock + Focus Stats + Rough Sheet */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl p-5 glass-card space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-bold text-slate-900 dark:text-white">Exam &amp; Focus Timer</span>
                <span className="font-mono tabular-nums">
                  {focusStats.sessionsCompleted} sessions · {focusStats.totalMinutes}m
                </span>
              </div>

              <div className="text-center py-4 rounded-xl bg-slate-100/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                <div className="text-4xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-white">
                  {formatClock(secondsLeft)}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {timerRunning
                    ? 'Session in progress'
                    : secondsLeft === 0
                    ? 'Time is up — great focus!'
                    : `${presetMinutes} minute preset`}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {TIMER_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => selectPreset(p.minutes)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors tabular-nums ${
                      presetMinutes === p.minutes
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {p.label} · {p.minutes}m
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (secondsLeft === 0) setSecondsLeft(presetMinutes * 60);
                    setTimerRunning((r) => !r);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {timerRunning ? 'Pause' : 'Start Timer'}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(presetMinutes * 60);
                  }}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl p-5 glass-card space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Rough Answer Sheet ({selectedPaper?.subjectCode || scratchSubject})
                </span>
                <button
                  onClick={exportScratchpad}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Export
                </button>
              </div>
              <textarea
                rows={7}
                value={scratchpads[selectedPaper?.subjectCode || scratchSubject] || ''}
                onChange={(e) => {
                  const key = selectedPaper?.subjectCode || scratchSubject;
                  setScratchpads((prev) => ({ ...prev, [key]: e.target.value }));
                }}
                placeholder="Outline answers, mark tough questions, or record your score out of 75..."
                className="w-full p-3 rounded-xl text-xs leading-relaxed bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
