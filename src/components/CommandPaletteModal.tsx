import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  FileText,
  Calculator,
  Target,
  Layers,
  CalendarClock,
  Columns2,
  X,
  CornerDownLeft,
  Wrench,
  Cpu,
  Grid,
  BookMarked,
  Youtube,
  Sigma,
  Binary,
} from 'lucide-react';
import { AcademicResource, NavSection } from '../types';
import { SUBJECTS } from '../data/resources';
import { ActiveToolkitId } from './ToolsHubView';

interface CommandPaletteModalProps {
  open: boolean;
  resources: AcademicResource[];
  onClose: () => void;
  onNavigate: (section: NavSection) => void;
  onOpenToolkit: (tool: ActiveToolkitId) => void;
  onOpenResource: (resource: AcademicResource) => void;
  onSelectSubject: (subjectCode: string) => void;
  onOpenCompare: () => void;
}

interface CommandItem {
  id: string;
  group: 'Tools' | 'Subjects' | 'Documents';
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  action: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  resources,
  onClose,
  onNavigate,
  onOpenToolkit,
  onOpenResource,
  onSelectSubject,
  onOpenCompare,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const toolItems: CommandItem[] = [
      {
        id: 'tool-exam-prep',
        group: 'Tools',
        title: 'Exam Prep & PYQ Topic Tracker',
        subtitle: 'Unit-by-unit mastery checklist and exam countdowns',
        icon: <Target className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onNavigate('exam-prep');
          onClose();
        },
      },
      {
        id: 'tool-calculators',
        group: 'Tools',
        title: 'SRM Grade, GPA & 75% Margin Lab',
        subtitle: 'End-Sem marks predictor, SGPA/CGPA simulator, attendance margin',
        icon: <Calculator className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onNavigate('calculators');
          onClose();
        },
      },
      {
        id: 'tool-study-arena',
        group: 'Tools',
        title: 'Study Arena (Flashcards & Timed Exam Mode)',
        subtitle: 'Formula flashcards, 3h SRM exam timer, and subject scratchpad',
        icon: <Layers className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onNavigate('study-arena');
          onClose();
        },
      },
      {
        id: 'tool-compare',
        group: 'Tools',
        title: 'Compare Two Papers Side-by-Side',
        subtitle: 'Inspect repeating questions across years or paper vs syllabus',
        icon: <Columns2 className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onClose();
          onOpenCompare();
        },
      },
      {
        id: 'tool-hub',
        group: 'Tools',
        title: 'Engineering & Study Toolkit Hub',
        subtitle: 'Matrix, K-Map, Logic Gates, Numerical Methods, Formula Sheet & Focus YouTube',
        icon: <Wrench className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onOpenToolkit(null);
          onClose();
        },
      },
      {
        id: 'tool-formula-sheet',
        group: 'Tools',
        title: 'Formula Sheet Builder',
        subtitle: 'Build and print a one-page exam cheat sheet',
        icon: <BookMarked className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onOpenToolkit('formula-sheet');
          onClose();
        },
      },
      {
        id: 'tool-focus-youtube',
        group: 'Tools',
        title: 'Focus YouTube Workspace',
        subtitle: 'Distraction-free lecture player with ambient sound & notes',
        icon: <Youtube className="w-4 h-4 text-rose-500" />,
        action: () => {
          onOpenToolkit('focus-youtube');
          onClose();
        },
      },
      {
        id: 'tool-matrix',
        group: 'Tools',
        title: 'Matrix Calculator',
        subtitle: 'Determinant, inverse, rank, RREF & eigenvalues with steps',
        icon: <Calculator className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onOpenToolkit('matrix');
          onClose();
        },
      },
      {
        id: 'tool-numerical',
        group: 'Tools',
        title: 'Numerical Methods Solver',
        subtitle: "Newton-Raphson, Bisection, Simpson's 1/3 & Trapezoidal rule",
        icon: <Sigma className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onOpenToolkit('numerical');
          onClose();
        },
      },
      {
        id: 'tool-number-converter',
        group: 'Tools',
        title: 'Number System Converter',
        subtitle: "Binary, Octal, Decimal, Hex & Two's Complement converter",
        icon: <Binary className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onOpenToolkit('number-converter');
          onClose();
        },
      },
      {
        id: 'tool-kmap',
        group: 'Tools',
        title: 'K-Map Solver (2–4 Variables)',
        subtitle: 'Interactive Karnaugh map with prime implicant groups & SOP/POS',
        icon: <Grid className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onOpenToolkit('kmap');
          onClose();
        },
      },
      {
        id: 'tool-logic-gates',
        group: 'Tools',
        title: 'Logic Gate Simulator',
        subtitle: 'Interactive AND, OR, NOT, NAND, NOR, XOR, XNOR circuit visualizer',
        icon: <Cpu className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onOpenToolkit('logic-gates');
          onClose();
        },
      },
      {
        id: 'tool-binary-ops',
        group: 'Tools',
        title: 'Binary & Bitwise Operations',
        subtitle: 'Bit-aligned AND, OR, XOR, ADD, SUB & shift calculator',
        icon: <Binary className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onOpenToolkit('binary-ops');
          onClose();
        },
      },
      {
        id: 'tool-truth-table',
        group: 'Tools',
        title: 'Truth Table & Boolean Simplifier',
        subtitle: 'Expression to truth table, minterms Σm, maxterms ΠM & SOP/POS',
        icon: <Grid className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onOpenToolkit('truth-table');
          onClose();
        },
      },
      {
        id: 'tool-timetable',
        group: 'Tools',
        title: 'Class Timetable (CSE IT AO1)',
        subtitle: 'View daily schedule and jump to class materials',
        icon: <CalendarClock className="w-4 h-4 text-indigo-500" />,
        action: () => {
          onNavigate('timetable');
          onClose();
        },
      },
    ];

    const subjectItems: CommandItem[] = SUBJECTS.map((s) => ({
      id: `sub-${s.code}`,
      group: 'Subjects',
      title: `${s.code} · ${s.name}`,
      subtitle: `${s.semester} · ${s.credits} credits · Filter library`,
      icon: <FileText className="w-4 h-4 text-violet-500" />,
      action: () => {
        onSelectSubject(s.code);
        onClose();
      },
    }));

    const docItems: CommandItem[] = resources.map((r) => ({
      id: `doc-${r.id}`,
      group: 'Documents',
      title: r.title,
      subtitle: `${r.subjectCode} · ${r.category} · ${r.fileName}`,
      icon: <FileText className="w-4 h-4 text-slate-400" />,
      action: () => {
        onOpenResource(r);
        onClose();
      },
    }));

    const all = [...toolItems, ...subjectItems, ...docItems];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 12);

    return all
      .filter((item) =>
        `${item.title} ${item.subtitle} ${item.group}`.toLowerCase().includes(q)
      )
      .slice(0, 15);
  }, [query, resources, onClose, onNavigate, onOpenToolkit, onOpenCompare, onOpenResource, onSelectSubject]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((idx) => (items.length ? (idx + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((idx) => (items.length ? (idx - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[selectedIdx]) {
      e.preventDefault();
      items[selectedIdx].action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-slate-950/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any PYQ, syllabus, subject, calculator, or tool..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close quick jump"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
          {items.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-slate-500">
              No matching resources or tools found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                onClick={item.action}
                onMouseEnter={() => setSelectedIdx(idx)}
                className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                  idx === selectedIdx
                    ? 'bg-indigo-600/10 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0">{item.icon}</div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{item.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {item.group} · {item.subtitle}
                    </div>
                  </div>
                </div>
                {idx === selectedIdx && (
                  <CornerDownLeft className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                )}
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>Use ↑↓ arrows to navigate · Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};
