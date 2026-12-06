import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Printer,
  Plus,
  Trash2,
  BookMarked,
  Youtube,
  Volume2,
  VolumeX,
  Download,
  Maximize2,
  Minimize2,
  Check,
  Sparkles,
} from 'lucide-react';
import { SUBJECTS } from '../../data/resources';
import { INITIAL_FLASHCARDS } from '../../data/studyData';

/* ============================================================================
   1. FORMULA SHEET BUILDER (One-Page Printable Cheat Sheet)
============================================================================ */

interface SheetFormulaItem {
  id: string;
  subjectCode: string;
  title: string;
  formula: string;
  note: string;
}

const SHEET_STORAGE_KEY = 'campusvault_formula_sheet_v1';

function getDefaultSheetItems(): SheetFormulaItem[] {
  return INITIAL_FLASHCARDS.filter((c) => c.formula)
    .slice(0, 10)
    .map((c) => ({
      id: `preset-${c.id}`,
      subjectCode: c.subjectCode,
      title: c.unit,
      formula: c.formula || '',
      note: c.back.split('.')[0] + '.',
    }));
}

export const FormulaSheetTool: React.FC = () => {
  const [sheetTitle, setSheetTitle] = useState('SRM KTR — One-Page Exam Formula Sheet');
  const [columns, setColumns] = useState<2 | 3>(2);
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [items, setItems] = useState<SheetFormulaItem[]>(() => {
    try {
      const raw = localStorage.getItem(SHEET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SheetFormulaItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return getDefaultSheetItems();
  });

  // Add custom formula form
  const [newSubject, setNewSubject] = useState(SUBJECTS[0].code);
  const [newTitle, setNewTitle] = useState('');
  const [newFormula, setNewFormula] = useState('');
  const [newNote, setNewNote] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SHEET_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const visibleItems = useMemo(
    () =>
      subjectFilter === 'All'
        ? items
        : items.filter((item) => item.subjectCode === subjectFilter),
    [items, subjectFilter]
  );

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newFormula.trim()) return;
    setItems((prev) => [
      {
        id: `custom-fs-${Date.now()}`,
        subjectCode: newSubject,
        title: newTitle.trim(),
        formula: newFormula.trim(),
        note: newNote.trim(),
      },
      ...prev,
    ]);
    setNewTitle('');
    setNewFormula('');
    setNewNote('');
  };

  const togglePresetFormula = (fcId: string) => {
    const targetId = `preset-${fcId}`;
    if (items.some((i) => i.id === targetId)) {
      setItems((prev) => prev.filter((i) => i.id !== targetId));
      return;
    }
    const card = INITIAL_FLASHCARDS.find((c) => c.id === fcId);
    if (!card || !card.formula) return;
    setItems((prev) => [
      ...prev,
      {
        id: targetId,
        subjectCode: card.subjectCode,
        title: card.unit,
        formula: card.formula || '',
        note: card.back.split('.')[0] + '.',
      },
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar (hidden during print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-indigo-500" />
            Formula Sheet Builder
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Assemble a dense one-page exam cheat sheet from SRM formulas or your own notes, then print or save as PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {([2, 3] as const).map((cols) => (
              <button
                key={cols}
                onClick={() => setColumns(cols)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  columns === cols ? 'bg-indigo-600 text-white' : 'text-slate-500'
                }`}
              >
                {cols} Cols
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowPicker((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            {showPicker ? 'Hide SRM Bank' : 'Pick SRM Formulas'}
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* SRM Formula Bank Picker (no-print) */}
      {showPicker && (
        <div className="no-print rounded-2xl p-5 glass-card space-y-3">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            Toggle Preloaded SRM Course Formulas ({INITIAL_FLASHCARDS.filter((c) => c.formula).length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
            {INITIAL_FLASHCARDS.filter((c) => c.formula).map((card) => {
              const included = items.some((i) => i.id === `preset-${card.id}`);
              return (
                <button
                  key={card.id}
                  onClick={() => togglePresetFormula(card.id)}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    included
                      ? 'bg-indigo-500/10 border-indigo-500/50 text-slate-900 dark:text-white'
                      : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {card.subjectCode}
                    </span>
                    {included && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                  </div>
                  <div className="text-xs font-semibold truncate mt-0.5">{card.unit}</div>
                  <div className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-300 truncate">
                    {card.formula}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Custom Formula Form & Filter (no-print) */}
      <form onSubmit={handleAddCustom} className="no-print rounded-2xl p-5 glass-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            Add Custom Formula Block
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSubjectFilter('All')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                subjectFilter === 'All'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              All ({items.length})
            </button>
            {SUBJECTS.map((s) => (
              <button
                type="button"
                key={s.code}
                onClick={() => setSubjectFilter(s.code)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                  subjectFilter === s.code
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                }`}
              >
                {s.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <select
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            className="sm:col-span-3 px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          >
            {SUBJECTS.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} · {s.shortName}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Topic / Name (e.g. Lagrange Multipliers)"
            className="sm:col-span-3 px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          />
          <input
            type="text"
            required
            value={newFormula}
            onChange={(e) => setNewFormula(e.target.value)}
            placeholder="Formula (e.g. ∇f = λ∇g)"
            className="sm:col-span-4 px-3 py-2 rounded-xl text-xs font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          />
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
        <input
          type="text"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Optional 1-line exam reminder or condition"
          className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
        />
      </form>

      {/* Printable One-Page Sheet Preview */}
      <div className="formula-print-sheet rounded-2xl p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <input
            type="text"
            value={sheetTitle}
            onChange={(e) => setSheetTitle(e.target.value)}
            aria-label="Formula sheet header title"
            className="flex-1 min-w-[200px] text-base sm:text-lg font-extrabold text-slate-900 dark:text-white bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded px-1"
          />
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {visibleItems.length} formulas · CampusVault SRM KTR
          </span>
        </div>

        {visibleItems.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No formulas in this view yet. Click &ldquo;Pick SRM Formulas&rdquo; or add a custom formula above.
          </div>
        ) : (
          <div
            className={`grid gap-3 ${
              columns === 3 ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="group relative p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 break-inside-avoid"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-cyan-400">
                    {item.subjectCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="no-print opacity-0 group-hover:opacity-100 p-1 rounded text-slate-400 hover:text-rose-500 transition-opacity"
                    aria-label="Remove formula"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                  {item.title}
                </div>
                <div className="mt-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs font-semibold text-indigo-700 dark:text-indigo-300 overflow-x-auto">
                  {item.formula}
                </div>
                {item.note && (
                  <p className="mt-1.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                    {item.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   2. FOCUS YOUTUBE WORKSPACE (Distraction-Free Embed + Web Audio Ambient Mixer)
============================================================================ */

type AmbientTrack = 'off' | 'rain' | 'brown' | 'drone';

const YT_NOTES_KEY = 'campusvault_focus_yt_notes_v1';

const CURATED_STUDY_VIDEOS = [
  { id: 'jfKfPfyJRdk', title: 'Lofi Beats — Study & Coding Radio', tag: 'Focus Music' },
  { id: 'fNk_zzaMoSs', title: '3Blue1Brown — Vectors & Linear Algebra', tag: '26MAB1001T' },
  { id: '8mAITcNt710', title: 'CS50 — C Programming & Problem Solving', tag: '26CSE1002J' },
  { id: 'mc979OhitAg', title: 'Circuit Analysis & KVL/KCL Fundamentals', tag: '26EEE1001T' },
];

function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').slice(0, 11);
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    const vParam = url.searchParams.get('v');
    if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) return vParam;
    const match = url.pathname.match(/\/(embed|shorts|live)\/([A-Za-z0-9_-]{11})/);
    if (match) return match[2];
  } catch {
    // ignore
  }
  return null;
}

export const FocusYouTubeTool: React.FC = () => {
  const [urlInput, setUrlInput] = useState('https://www.youtube.com/watch?v=fNk_zzaMoSs');
  const [videoId, setVideoId] = useState('fNk_zzaMoSs');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [theaterMode, setTheaterMode] = useState(false);

  // Ambient Sound Engine (Pure Web Audio API)
  const [ambient, setAmbient] = useState<AmbientTrack>('off');
  const [volume, setVolume] = useState<number>(35);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const stopNodesRef = useRef<Array<() => void>>([]);

  // Per-video Notes
  const [notesMap, setNotesMap] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(YT_NOTES_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(YT_NOTES_KEY, JSON.stringify(notesMap));
    } catch {
      // ignore
    }
  }, [notesMap]);

  const stopAmbientAudio = () => {
    stopNodesRef.current.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore
      }
    });
    stopNodesRef.current = [];
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
      gainNodeRef.current = null;
    }
  };

  useEffect(() => {
    stopAmbientAudio();
    if (ambient === 'off') return;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime((volume / 100) * 0.25, ctx.currentTime);
      masterGain.connect(ctx.destination);

      audioCtxRef.current = ctx;
      gainNodeRef.current = masterGain;

      if (ambient === 'drone') {
        const freqs = [110, 164.81, 220];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, ctx.currentTime);
          oscGain.gain.setValueAtTime(idx === 0 ? 0.35 : 0.14, ctx.currentTime);
          osc.connect(oscGain);
          oscGain.connect(masterGain);
          osc.start();
          stopNodesRef.current.push(() => osc.stop());
        });
      } else {
        // Noise buffer for Rain (bandpass pink-ish) or Brown Noise (lowpass)
        const bufferSize = ctx.sampleRate * 3;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          if (ambient === 'brown') {
            data[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = data[i];
            data[i] *= 3.2;
          } else {
            data[i] = white * 0.45;
          }
        }

        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = ambient === 'rain' ? 'bandpass' : 'lowpass';
        filter.frequency.setValueAtTime(ambient === 'rain' ? 1150 : 320, ctx.currentTime);
        filter.Q.setValueAtTime(ambient === 'rain' ? 0.7 : 1.0, ctx.currentTime);

        src.connect(filter);
        filter.connect(masterGain);
        src.start();
        stopNodesRef.current.push(() => src.stop());
      }
    } catch {
      // ignore autoplay block
    }

    return () => {
      stopAmbientAudio();
    };
  }, [ambient]);

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(
        (volume / 100) * 0.25,
        audioCtxRef.current.currentTime,
        0.05
      );
    }
  }, [volume]);

  const handleLoadUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractYouTubeId(urlInput);
    if (!id) {
      setUrlError('Paste a valid YouTube video URL or 11-character video ID.');
      return;
    }
    setUrlError(null);
    setVideoId(id);
  };

  const exportNotes = () => {
    const content = notesMap[videoId] || '';
    const blob = new Blob(
      [`# Focus YouTube Study Notes (${videoId})\nSource: https://youtu.be/${videoId}\n\n${content}`],
      { type: 'text/markdown;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lecture_notes_${videoId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Youtube className="w-5 h-5 text-rose-500" />
            Focus YouTube Workspace
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Distraction-free lecture player (no sidebar recommendations) with built-in ambient sound mixer and synced notes.
          </p>
        </div>

        <button
          onClick={() => setTheaterMode((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500 whitespace-nowrap"
        >
          {theaterMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          {theaterMode ? 'Split View' : 'Theater Mode'}
        </button>
      </div>

      {/* URL Loader + Quick Study Presets */}
      <div className="rounded-2xl p-4 glass-card space-y-3">
        <form onSubmit={handleLoadUrl} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste any YouTube lecture URL or video ID..."
            className="flex-1 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white whitespace-nowrap"
          >
            Load Lecture
          </button>
        </form>

        {urlError && <p className="text-xs text-rose-500">{urlError}</p>}

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500 mr-1">Curated:</span>
          {CURATED_STUDY_VIDEOS.map((vid) => (
            <button
              key={vid.id}
              onClick={() => {
                setVideoId(vid.id);
                setUrlInput(`https://www.youtube.com/watch?v=${vid.id}`);
                setUrlError(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                videoId === vid.id
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              {vid.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className={theaterMode ? 'lg:col-span-12 space-y-4' : 'lg:col-span-8 space-y-4'}>
          <div className="rounded-2xl overflow-hidden bg-black border border-slate-800 aspect-video shadow-xl">
            <iframe
              key={videoId}
              src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`}
              title="Focus YouTube Study Player"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          {/* Ambient Sound Mixer */}
          <div className="rounded-2xl p-4 glass-card flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white mr-1">
                {ambient === 'off' ? (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-cyan-500" />
                )}
                Ambient Sound
              </div>
              {(
                [
                  { id: 'off', label: 'Off' },
                  { id: 'rain', label: 'Soft Rain' },
                  { id: 'brown', label: 'Brown Noise' },
                  { id: 'drone', label: 'Lo-Fi Drone' },
                ] as const
              ).map((track) => (
                <button
                  key={track.id}
                  onClick={() => setAmbient(track.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    ambient === track.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {track.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 min-w-[150px]">
              <span className="text-[11px] font-mono text-slate-500">Vol {volume}%</span>
              <input
                type="range"
                min={5}
                max={100}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                disabled={ambient === 'off'}
                aria-label="Ambient sound volume"
                className="flex-1 accent-indigo-600 disabled:opacity-40"
              />
            </div>
          </div>
        </div>

        {/* Lecture Notes */}
        <aside className={theaterMode ? 'lg:col-span-12' : 'lg:col-span-4'}>
          <div className="rounded-2xl p-5 glass-card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Lecture Notes
              </span>
              <button
                onClick={exportNotes}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" /> Export .md
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Saved automatically for video <span className="font-mono">{videoId}</span> on this device.
            </p>
            <textarea
              rows={theaterMode ? 6 : 14}
              value={notesMap[videoId] || ''}
              onChange={(e) =>
                setNotesMap((prev) => ({ ...prev, [videoId]: e.target.value }))
              }
              placeholder="Write key timestamps (e.g. 04:20 — Eigenvalue intuition), formulas, or exam takeaways..."
              className="w-full p-3 rounded-xl text-xs leading-relaxed bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </aside>
      </div>
    </div>
  );
};
