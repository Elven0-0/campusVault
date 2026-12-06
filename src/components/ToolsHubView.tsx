import React from 'react';
import {
  CalendarClock,
  Layers,
  FileText,
  BookMarked,
  Clock,
  Youtube,
  Calculator,
  Binary,
  Sigma,
  Grid3X3,
  Cpu,
  Grid,
  Table,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { NavSection } from '../types';
import {
  MatrixCalculatorTool,
  NumberConverterTool,
  NumericalMethodsTool,
} from './tools/EngineeringCalculators';
import {
  BinaryOperationsTool,
  KMapSolverTool,
  LogicGateSimulatorTool,
  TruthTableTool,
} from './tools/DigitalLogicTools';
import {
  FormulaSheetTool,
  FocusYouTubeTool,
} from './tools/FocusAndSheetTools';

export type ActiveToolkitId =
  | null
  | 'formula-sheet'
  | 'focus-youtube'
  | 'number-converter'
  | 'matrix'
  | 'numerical'
  | 'logic-gates'
  | 'binary-ops'
  | 'kmap'
  | 'truth-table';

interface ToolsHubViewProps {
  activeTool: ActiveToolkitId;
  onSelectTool: (tool: ActiveToolkitId) => void;
  onNavigateSection: (section: NavSection) => void;
}

interface HubCardItem {
  id: string;
  title: string;
  description: string;
  icon: React.FC<{ className?: string }>;
  onClick: () => void;
}

export const ToolsHubView: React.FC<ToolsHubViewProps> = ({
  activeTool,
  onSelectTool,
  onNavigateSection,
}) => {
  const categories: Array<{ label: string; items: HubCardItem[] }> = [
    {
      label: 'PLAN & REVISE',
      items: [
        {
          id: 'exam-planner',
          title: 'Exam Planner',
          description: 'Countdown and a day-by-day backlog plan',
          icon: CalendarClock,
          onClick: () => onNavigateSection('exam-prep'),
        },
        {
          id: 'flashcards',
          title: 'Flashcards',
          description: 'Spaced revision with Leitner boxes',
          icon: Layers,
          onClick: () => onNavigateSection('study-arena'),
        },
        {
          id: 'quick-notes',
          title: 'Quick Notes',
          description: 'Jot down key points during study sessions',
          icon: FileText,
          onClick: () => onNavigateSection('study-arena'),
        },
        {
          id: 'formula-sheet',
          title: 'Formula Sheet',
          description: 'Build and print a one-page cheat sheet',
          icon: BookMarked,
          onClick: () => onSelectTool('formula-sheet'),
        },
      ],
    },
    {
      label: 'FOCUS',
      items: [
        {
          id: 'focus-timer',
          title: 'Focus Timer',
          description: 'Pomodoro timer with breaks',
          icon: Clock,
          onClick: () => onNavigateSection('study-arena'),
        },
        {
          id: 'focus-youtube',
          title: 'Focus YouTube',
          description: 'A focused video workspace with ambient sound',
          icon: Youtube,
          onClick: () => onSelectTool('focus-youtube'),
        },
      ],
    },
    {
      label: 'CALCULATORS',
      items: [
        {
          id: 'gpa-predictor',
          title: 'SGPA / CGPA & Grade Predictor',
          description: 'GPA, CGPA, attendance margin & internal marks',
          icon: Calculator,
          onClick: () => onNavigateSection('calculators'),
        },
        {
          id: 'number-converter',
          title: 'Number Converter',
          description: 'Binary, Octal, Hex, Decimal converter',
          icon: Binary,
          onClick: () => onSelectTool('number-converter'),
        },
        {
          id: 'matrix',
          title: 'Matrix Calculator',
          description: 'Determinant, inverse, rank, eigenvalues with steps',
          icon: Grid3X3,
          onClick: () => onSelectTool('matrix'),
        },
        {
          id: 'numerical',
          title: 'Numerical Methods',
          description: 'Newton–Raphson, bisection, Simpson, trapezoidal',
          icon: Sigma,
          onClick: () => onSelectTool('numerical'),
        },
      ],
    },
    {
      label: 'DIGITAL LOGIC',
      items: [
        {
          id: 'logic-gates',
          title: 'Logic Gate Simulator',
          description: 'Visualize logic gates with live signals',
          icon: Cpu,
          onClick: () => onSelectTool('logic-gates'),
        },
        {
          id: 'binary-ops',
          title: 'Binary Operations',
          description: 'Bitwise AND, OR, XOR, ADD, SUB & shifts',
          icon: Binary,
          onClick: () => onSelectTool('binary-ops'),
        },
        {
          id: 'kmap',
          title: 'K-Map Solver',
          description: '2–4 variable Karnaugh maps with groups and minimal SOP/POS',
          icon: Grid,
          onClick: () => onSelectTool('kmap'),
        },
        {
          id: 'truth-table',
          title: 'Truth Table',
          description: 'Expression to table, minterms and simplified form',
          icon: Table,
          onClick: () => onSelectTool('truth-table'),
        },
      ],
    },
  ];

  // Active sub-tool view with clean back breadcrumb
  if (activeTool) {
    const toolNameMap: Record<Exclude<ActiveToolkitId, null>, string> = {
      'formula-sheet': 'Formula Sheet Builder',
      'focus-youtube': 'Focus YouTube Workspace',
      'number-converter': 'Number Converter',
      matrix: 'Matrix Calculator',
      numerical: 'Numerical Methods',
      'logic-gates': 'Logic Gate Simulator',
      'binary-ops': 'Binary Operations',
      kmap: 'K-Map Solver',
      'truth-table': 'Truth Table Generator',
    };

    return (
      <div className="space-y-5">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => onSelectTool(null)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Toolkit Modules
          </button>

          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Toolkit Hub / <span className="text-slate-900 dark:text-white font-semibold">{toolNameMap[activeTool]}</span>
          </div>
        </div>

        {activeTool === 'formula-sheet' && <FormulaSheetTool />}
        {activeTool === 'focus-youtube' && <FocusYouTubeTool />}
        {activeTool === 'number-converter' && <NumberConverterTool />}
        {activeTool === 'matrix' && <MatrixCalculatorTool />}
        {activeTool === 'numerical' && <NumericalMethodsTool />}
        {activeTool === 'logic-gates' && <LogicGateSimulatorTool />}
        {activeTool === 'binary-ops' && <BinaryOperationsTool />}
        {activeTool === 'kmap' && <KMapSolverTool />}
        {activeTool === 'truth-table' && <TruthTableTool />}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Engineering &amp; Study Toolkit
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Every calculator, digital logic lab, printable formula sheet, and distraction-free focus workspace in one hub.
        </p>
      </div>

      <div className="space-y-8">
        {categories.map((cat) => (
          <section key={cat.label} className="space-y-3.5">
            <div className="flex items-center gap-3">
              <h3 className="text-[11px] font-mono font-bold tracking-[0.16em] text-slate-500 dark:text-slate-400 shrink-0">
                {cat.label}
              </h3>
              <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-800/80" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cat.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={item.onClick}
                    className="group text-left rounded-2xl p-5 bg-white dark:bg-[#111420] border border-slate-200/90 dark:border-white/[0.08] hover:border-indigo-500/60 dark:hover:border-violet-400/50 hover:shadow-lg hover:shadow-indigo-500/5 transition-all flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 dark:bg-violet-500/15 border border-indigo-500/15 dark:border-violet-400/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5 text-indigo-600 dark:text-violet-300" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-violet-200 transition-colors">
                          {item.title}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center shrink-0 text-slate-500 dark:text-violet-300 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
