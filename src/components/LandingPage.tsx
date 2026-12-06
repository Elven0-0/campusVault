import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Compass,
  FlaskConical,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  ChevronRight,
  FileText,
  Clock,
} from 'lucide-react';
import { NavSection } from '../types';

interface LandingPageProps {
  onLaunchApp: (targetSection?: NavSection) => void;
  resourceCount: number;
  subjectCount: number;
}

type SpotlightKey = 'calculators' | 'day-order' | 'lab-vault' | 'roadmaps';

const DAY_ORDER_PREVIEW: Record<
  number,
  { code: string; label: string; nextClass: string; room: string; time: string }
> = {
  1: { code: 'DAY ORDER 01', label: 'Monday Rotation', nextClass: '26MAB1001T · Calculus & Linear Algebra', room: 'TP-402', time: '08:00 – 09:40' },
  2: { code: 'DAY ORDER 02', label: 'Tuesday Rotation', nextClass: '26CSE1002J · PPS eLab Session', room: 'UB-Lab 3', time: '09:45 – 11:30' },
  3: { code: 'DAY ORDER 03', label: 'Wednesday Rotation', nextClass: '26EEE1001T · Electrical & Electronics', room: 'TP-305', time: '10:40 – 12:30' },
  4: { code: 'DAY ORDER 04', label: 'Thursday Rotation', nextClass: '26PYB1001J · Quantum Comp. Intelligence', room: 'TP-508', time: '13:25 – 15:10' },
  5: { code: 'DAY ORDER 05', label: 'Friday Rotation', nextClass: '26CSE1002J · Problem Solving Studio', room: 'TP-204', time: '08:50 – 10:35' },
};

const SPOTLIGHT_TABS: Array<{
  key: SpotlightKey;
  label: string;
  targetSection: NavSection;
  badge: string;
  headline: string;
  description: string;
  highlights: string[];
  metrics: Array<{ label: string; value: string; accent: string }>;
}> = [
  {
    key: 'calculators',
    label: 'Calculators',
    targetSection: 'calculators',
    badge: 'SRM 10-POINT ENGINE',
    headline: 'Know your exact End-Sem target before exam week starts.',
    description:
      'Enter your internal marks to compute required End-Sem scores for O, A+, and A grades, simulate target CGPA across semesters, and monitor your 75% attendance safety buffer offline.',
    highlights: [
      'Internal-to-End-Sem grade threshold predictor (60/40 & 50/50 splits)',
      'Reverse Target CGPA simulator on the official SRM 10-point scale',
      'Instant 75% attendance margin tracker — safe classes to skip or attend',
    ],
    metrics: [
      { label: 'Projected SGPA', value: '9.14', accent: 'text-cyan-300' },
      { label: 'O-Grade Target', value: '62 / 75', accent: 'text-violet-300' },
      { label: 'Attendance Buffer', value: '+5 hrs', accent: 'text-emerald-300' },
    ],
  },
  {
    key: 'day-order',
    label: 'Day-Order',
    targetSection: 'timetable',
    badge: '5-DAY ORDER ROTATION',
    headline: 'Built natively around SRM KTR’s Day-Order schedule.',
    description:
      'Never miss a lab slot or room change. View today’s active lectures, tutorials, and practicals—and click any class to jump directly into its past papers and syllabus.',
    highlights: [
      'Live ongoing class highlighting across all 5 rotation days',
      'One-tap jump from any timetable slot to subject PYQs & manuals',
      'Clean mobile-first schedule view with room numbers and timings',
    ],
    metrics: [
      { label: 'Active Rotation', value: 'DO 03', accent: 'text-cyan-300' },
      { label: 'Weekly Sync', value: '5 Days', accent: 'text-violet-300' },
      { label: 'Section Preset', value: 'AO1', accent: 'text-emerald-300' },
    ],
  },
  {
    key: 'lab-vault',
    label: 'Lab Vault',
    targetSection: 'lab-manuals',
    badge: 'OFFLINE-READY PDFS',
    headline: 'Lab manuals, eLab banks, and past papers—instant and side by side.',
    description:
      'Preview verified SRM PDFs right inside the browser, compare two question papers side by side to spot repeating problems, and save personal revision notes locally per document.',
    highlights: [
      'Side-by-side PDF comparator for multi-year PYQ pattern analysis',
      'Per-paper auto-saved personal notes & instant Ctrl+K Quick Jump',
      'PWA offline caching keeps opened manuals available without campus Wi-Fi',
    ],
    metrics: [
      { label: 'Viewer Mode', value: 'Dual Pane', accent: 'text-cyan-300' },
      { label: 'Offline Cache', value: 'Enabled', accent: 'text-emerald-300' },
      { label: 'Quick Launch', value: '⌘K / Ctrl+K', accent: 'text-violet-300' },
    ],
  },
  {
    key: 'roadmaps',
    label: 'Roadmaps',
    targetSection: 'exam-prep',
    badge: 'UNIT MASTERY & FLASHCARDS',
    headline: 'Structured syllabus milestones and high-yield exam roadmaps.',
    description:
      'Track Unit 1–5 mastery for every course, see which topics appear most in past papers, drill formula flashcards, and practice under timed 90m Cycle Test or 3-hour End-Sem clocks.',
    highlights: [
      'Unit-by-unit readiness checklist mapped automatically to real PYQs',
      'Custom CT & End-Sem countdowns with daily revision pace targets',
      'Active-recall formula flashcard deck & timed exam simulation arena',
    ],
    metrics: [
      { label: 'Unit Coverage', value: 'Units 1–5', accent: 'text-cyan-300' },
      { label: 'Exam Presets', value: '90m / 180m', accent: 'text-violet-300' },
      { label: 'PYQ Mapping', value: 'Automatic', accent: 'text-emerald-300' },
    ],
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  resourceCount,
  subjectCount,
}) => {
  const [activeTab, setActiveTab] = useState<SpotlightKey>('calculators');
  const [dayOrder, setDayOrder] = useState<number>(3);
  const [hudTilt, setHudTilt] = useState({ rx: 4, ry: -6 });
  const [visibleSections, setVisibleSections] = useState<Record<string, boolean>>({});
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Scroll-reveal entrance observer
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setVisibleSections({ features: true, modules: true, telemetry: true, cta: true });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const key = entry.target.getAttribute('data-reveal');
            if (key) {
              setVisibleSections((prev) => ({ ...prev, [key]: true }));
            }
          }
        });
      },
      { threshold: 0.12 }
    );

    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const currentDayInfo = DAY_ORDER_PREVIEW[dayOrder];
  const currentSpotlight =
    SPOTLIGHT_TABS.find((t) => t.key === activeTab) || SPOTLIGHT_TABS[0];

  const scrollToAndFocus = (anchorId: string, spotlight?: SpotlightKey) => {
    if (spotlight) setActiveTab(spotlight);
    const el = document.getElementById(anchorId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // SVG ring math for 82.4% Attendance Margin gauge
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const attendancePercent = 82.4;
  const ringOffset = ringCircumference * (1 - attendancePercent / 100);

  return (
    <div className="min-h-screen bg-obsidian-950 text-slate-100 relative overflow-x-clip selection:bg-cyan-400/30 selection:text-white">
      {/* Ambient Cyber-Grid & Neon Radial Backdrops */}
      <div className="fixed inset-0 pointer-events-none z-0 landing-cyber-grid opacity-70" aria-hidden="true" />
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-32 left-[10%] w-[520px] h-[520px] rounded-full blur-[130px] opacity-25"
          style={{ background: 'radial-gradient(circle, #00F0FF 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-[28%] -right-24 w-[580px] h-[580px] rounded-full blur-[140px] opacity-25"
          style={{ background: 'radial-gradient(circle, #7C3AED 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-[-160px] left-[28%] w-[540px] h-[540px] rounded-full blur-[140px] opacity-20"
          style={{ background: 'radial-gradient(circle, #10B981 0%, transparent 70%)' }}
        />
      </div>

      {/* 1. Floating Glass Navigation Bar (Sticky) */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-4">
        <div className="max-w-7xl mx-auto rounded-2xl bg-obsidian-900/75 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/40 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Left: Brand Wordmark */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 shrink-0 text-left group"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-violet-600 p-[1px] shadow-lg shadow-cyan-500/20">
              <span className="w-full h-full rounded-[11px] bg-obsidian-950/90 flex items-center justify-center text-cyan-300 group-hover:text-white transition-colors">
                <GraduationCap className="w-5 h-5" />
              </span>
            </span>
            <span className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-display text-lg font-bold tracking-tight text-white">
                CampusVault
              </span>
              <span className="hidden sm:inline-block font-mono text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 rounded-md bg-cyan-400/10 text-cyan-300 border border-cyan-400/25">
                SRM KTR
              </span>
            </span>
          </button>

          {/* Center: Smooth-Scroll Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <button
              onClick={() => scrollToAndFocus('features')}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              Features
            </button>
            <button
              onClick={() => scrollToAndFocus('modules')}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              Modules
            </button>
            <button
              onClick={() => scrollToAndFocus('modules', 'calculators')}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              Calculators
            </button>
            <button
              onClick={() => scrollToAndFocus('modules', 'roadmaps')}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              Roadmaps
            </button>
          </nav>

          {/* Right: Glowing Gradient Launch CTA */}
          <button
            onClick={() => onLaunchApp('home')}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-obsidian-950 bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 hover:from-cyan-200 hover:to-violet-400 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-400/40 transition-all whitespace-nowrap shrink-0"
          >
            <span>Launch Vault</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="relative z-10">
        {/* 2. Futuristic Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Left Copy */}
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-cyan-400/25 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
                </span>
                <span className="font-mono text-[11px] font-semibold tracking-widest text-cyan-300">
                  SRM KTR • NEXT-GEN ACADEMIC OS
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.08] text-balance">
                <span className="text-white">Your Entire Semester. </span>
                <span className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
                  Engineered in One Vault.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300/90 leading-relaxed max-w-xl">
                CampusVault unifies verified SRM KTR question papers, lab manuals, Day-Order schedules, real-time attendance &amp; SGPA calculators, structured syllabus roadmaps, and study tools into one zero-lag academic hub.
              </p>

              {/* Dual CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={() => onLaunchApp('home')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-bold text-obsidian-950 bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 hover:brightness-110 shadow-xl shadow-cyan-500/25 transition-all hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <span>Launch CampusVault</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollToAndFocus('modules')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-100 bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 hover:border-cyan-400/40 backdrop-blur-md transition-all whitespace-nowrap"
                >
                  <span>Explore Modules</span>
                  <ChevronRight className="w-4 h-4 text-cyan-300" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-mono text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  100% Free &amp; Offline PWA
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                  {resourceCount} Indexed PDFs · {subjectCount} Core Subjects
                </span>
              </div>
            </div>

            {/* Hero Right: Floating Interactive Glass HUD Mockup */}
            <div
              className="lg:col-span-6"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width - 0.5;
                const py = (e.clientY - rect.top) / rect.height - 0.5;
                setHudTilt({ rx: -py * 8, ry: px * 10 });
              }}
              onMouseLeave={() => setHudTilt({ rx: 4, ry: -6 })}
            >
              <div
                className="relative transition-transform duration-300 ease-out"
                style={{
                  transform: `perspective(1200px) rotateX(${hudTilt.rx}deg) rotateY(${hudTilt.ry}deg)`,
                }}
              >
                {/* Glow halo behind HUD */}
                <div
                  className="absolute -inset-4 rounded-3xl blur-2xl opacity-35 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(0,240,255,0.45), rgba(124,58,237,0.45))',
                  }}
                />

                {/* Main Frosted HUD Frame */}
                <div className="relative rounded-3xl p-5 sm:p-6 landing-glass space-y-5 animate-float-slow">
                  {/* HUD Top Chrome */}
                  <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                      <span className="ml-2 font-mono text-[11px] text-slate-400">
                        campusvault.ktr // live-hud
                      </span>
                    </div>

                    {/* Interactive Day-Order Indicator Pill */}
                    <button
                      onClick={() => setDayOrder((d) => (d % 5) + 1)}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/40 text-cyan-300 font-mono text-[11px] font-bold tracking-wider hover:bg-cyan-400/25 transition-colors whitespace-nowrap"
                      title="Click to cycle SRM Day-Order 01–05"
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>{currentDayInfo.code}</span>
                    </button>
                  </div>

                  {/* Middle Widgets: Attendance Ring Gauge + SGPA Predictor */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Attendance Margin Ring Gauge */}
                    <div className="rounded-2xl p-4 bg-obsidian-950/75 border border-white/10 flex items-center gap-4">
                      <div className="relative w-20 h-20 shrink-0">
                        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 96 96">
                          <circle
                            cx="48"
                            cy="48"
                            r={ringRadius}
                            stroke="rgba(255,255,255,0.08)"
                            strokeWidth="7"
                            fill="none"
                          />
                          <circle
                            cx="48"
                            cy="48"
                            r={ringRadius}
                            stroke="#10B981"
                            strokeWidth="7"
                            strokeLinecap="round"
                            fill="none"
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringOffset}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="font-mono text-sm font-bold tabular-nums text-white">
                            {attendancePercent}%
                          </span>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                          Attendance Margin
                        </div>
                        <div className="font-mono text-xs font-bold text-emerald-400 mt-1">
                          82.4% — SAFE ZONE
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">
                          +5 classes above 75% threshold
                        </p>
                      </div>
                    </div>

                    {/* SGPA Predictor Mini Readout */}
                    <div className="rounded-2xl p-4 bg-obsidian-950/75 border border-white/10 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                          SGPA Predictor
                        </span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-400/30">
                          10-PT
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="font-mono text-3xl font-bold tabular-nums text-white">
                          9.14
                        </span>
                        <span className="font-mono text-xs font-semibold text-cyan-300">
                          SGPA
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 mt-3">
                        {[
                          { label: 'CLA', pct: '88%' },
                          { label: 'PPS', pct: '94%' },
                          { label: 'EEE', pct: '84%' },
                          { label: 'SQCI', pct: '91%' },
                        ].map((bar) => (
                          <div key={bar.label} className="space-y-1">
                            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"
                                style={{ width: bar.pct }}
                              />
                            </div>
                            <div className="font-mono text-[9px] text-slate-400 text-center">
                              {bar.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Live Day-Order Slot & Quick Enter */}
                  <div className="rounded-2xl p-4 bg-gradient-to-r from-cyan-500/[0.08] via-indigo-500/[0.08] to-violet-500/[0.08] border border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-mono text-[10px] text-cyan-300">
                        <Clock className="w-3 h-3" />
                        <span>{currentDayInfo.label} · {currentDayInfo.time} · {currentDayInfo.room}</span>
                      </div>
                      <div className="text-sm font-semibold text-white mt-1 truncate">
                        {currentDayInfo.nextClass}
                      </div>
                    </div>
                    <button
                      onClick={() => onLaunchApp('timetable')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-cyan-400/20 text-white border border-white/15 hover:border-cyan-400/40 transition-colors whitespace-nowrap"
                    >
                      Open Schedule <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Asymmetric Bento Grid Feature Showcase ("Core Modules") */}
        <section
          id="features"
          data-reveal="features"
          ref={(el) => {
            sectionRefs.current.features = el;
          }}
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 transition-all duration-700 ${
            visibleSections.features ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-2'
          }`}
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <div className="font-mono text-xs font-semibold tracking-widest uppercase text-cyan-300 mb-2">
                Core Modules
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                Six purpose-built modules engineered for SRM KTR.
              </h2>
            </div>
            <button
              onClick={() => onLaunchApp('home')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap"
            >
              Launch full workspace <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {/* Card 1: Wide */}
            <button
              onClick={() => onLaunchApp('home')}
              className="lg:col-span-7 text-left rounded-3xl p-6 sm:p-7 landing-glass transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition-transform">
                  <BookOpen className="w-6 h-6" />
                </div>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {resourceCount} PDFs · Instant Preview
                </span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white group-hover:text-cyan-200 transition-colors">
                  Academic Overview &amp; Vault
                </h3>
                <p className="text-sm text-slate-300/85 mt-2 leading-relaxed max-w-xl">
                  Centralized semester notes, verified previous-year question papers, official syllabi, and side-by-side PDF comparison ready in one search.
                </p>
              </div>
            </button>

            {/* Card 2 */}
            <button
              onClick={() => onLaunchApp('lab-manuals')}
              className="lg:col-span-5 text-left rounded-3xl p-6 sm:p-7 landing-glass transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center text-violet-300 group-hover:scale-105 transition-transform">
                  <FlaskConical className="w-6 h-6" />
                </div>
                <span className="font-mono text-[11px] text-slate-400">eLab &amp; Practicals</span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white group-hover:text-violet-200 transition-colors">
                  Lab Manuals Hub
                </h3>
                <p className="text-sm text-slate-300/85 mt-2 leading-relaxed">
                  Structured practical records, circuit manuals, and eLab coding references cached offline when you need them in the lab.
                </p>
              </div>
            </button>

            {/* Card 3 */}
            <button
              onClick={() => onLaunchApp('tools')}
              className="lg:col-span-5 text-left rounded-3xl p-6 sm:p-7 landing-glass transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 group-hover:scale-105 transition-transform">
                  <Calculator className="w-6 h-6" />
                </div>
                <span className="font-mono text-[11px] text-emerald-300 tabular-nums">14+ Engineering Tools</span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white group-hover:text-emerald-200 transition-colors">
                  Smart Calculators &amp; Digital Logic Hub
                </h3>
                <p className="text-sm text-slate-300/85 mt-2 leading-relaxed">
                  SGPA/CGPA, Matrix solver, Numerical methods, K-Map minimizer, Logic Gate simulator, Printable Formula Sheet, and Focus YouTube.
                </p>
              </div>
            </button>

            {/* Card 4: Wide */}
            <button
              onClick={() => onLaunchApp('timetable')}
              className="lg:col-span-7 text-left rounded-3xl p-6 sm:p-7 landing-glass transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 group-hover:scale-105 transition-transform">
                  <CalendarClock className="w-6 h-6" />
                </div>
                <span className="font-mono text-[11px] text-cyan-300">5-Day Order Sync</span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white group-hover:text-sky-200 transition-colors">
                  Day-Order &amp; Planner
                </h3>
                <p className="text-sm text-slate-300/85 mt-2 leading-relaxed max-w-xl">
                  Built around SRM’s 5-day order rotation to track live lectures, lab rooms, and upcoming CT/End-Sem countdowns effortlessly.
                </p>
              </div>
            </button>

            {/* Card 5 */}
            <button
              onClick={() => onLaunchApp('exam-prep')}
              className="lg:col-span-6 text-left rounded-3xl p-6 sm:p-7 landing-glass transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 group-hover:scale-105 transition-transform">
                  <Compass className="w-6 h-6" />
                </div>
                <span className="font-mono text-[11px] text-slate-400">Units 1–5 + PYQs</span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white group-hover:text-indigo-200 transition-colors">
                  Skill Roadmaps &amp; Exam Prep
                </h3>
                <p className="text-sm text-slate-300/85 mt-2 leading-relaxed">
                  Structured unit milestones, PYQ topic frequency maps, and curated technical tracks designed to take you beyond the classroom.
                </p>
              </div>
            </button>

            {/* Card 6 */}
            <button
              onClick={() => onLaunchApp('study-arena')}
              className="lg:col-span-6 text-left rounded-3xl p-6 sm:p-7 landing-glass transition-all duration-300 hover:-translate-y-1 group flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-2xl bg-fuchsia-500/15 border border-fuchsia-400/30 flex items-center justify-center text-fuchsia-300 group-hover:scale-105 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <span className="font-mono text-[11px] text-slate-400">Study Arena &amp; Community</span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white group-hover:text-fuchsia-200 transition-colors">
                  Mentorship &amp; Study Arena
                </h3>
                <p className="text-sm text-slate-300/85 mt-2 leading-relaxed">
                  Active-recall flashcards, timed 3-hour exam simulation, peer-verified study strategies, and focused prep sprints for campus workshops and exams.
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* 4. Interactive Module Spotlight */}
        <section
          id="modules"
          data-reveal="modules"
          ref={(el) => {
            sectionRefs.current.modules = el;
          }}
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 transition-all duration-700 ${
            visibleSections.modules ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-2'
          }`}
        >
          <div className="text-center max-w-2xl mx-auto mb-8">
            <div className="font-mono text-xs font-semibold tracking-widest uppercase text-cyan-300 mb-2">
              Interactive Spotlight
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Preview each module before stepping inside.
            </h2>
          </div>

          {/* Segmented Tab Bar */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-obsidian-900/90 border border-white/10 backdrop-blur-xl">
              {SPOTLIGHT_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                    activeTab === tab.key
                      ? 'bg-gradient-to-r from-cyan-400/20 to-violet-500/25 text-white border border-cyan-400/40 shadow-lg shadow-cyan-500/10'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Glowing HUD Showcase Card */}
          <div
            key={currentSpotlight.key}
            className="rounded-3xl p-6 sm:p-8 lg:p-10 landing-glass grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-fade-up"
          >
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-widest text-cyan-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{currentSpotlight.badge}</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug text-balance">
                {currentSpotlight.headline}
              </h3>

              <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed">
                {currentSpotlight.description}
              </p>

              <ul className="space-y-2.5 pt-1">
                {currentSpotlight.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <button
                  onClick={() => onLaunchApp(currentSpotlight.targetSection)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-obsidian-950 bg-gradient-to-r from-cyan-300 to-indigo-400 hover:brightness-110 shadow-lg shadow-cyan-500/20 transition-all whitespace-nowrap"
                >
                  <span>Open Module</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Telemetry Panel */}
            <div className="lg:col-span-5 space-y-3.5">
              <div className="rounded-2xl p-5 bg-obsidian-950/85 border border-white/10 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-3 border-b border-white/10">
                  <span>MODULE TELEMETRY</span>
                  <span className="text-emerald-400">READY</span>
                </div>

                <div className="space-y-3">
                  {currentSpotlight.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]"
                    >
                      <span className="text-xs text-slate-400">{m.label}</span>
                      <span className={`font-mono text-base font-bold tabular-nums ${m.accent}`}>
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    Local-first privacy
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-violet-400" />
                    Zero paywalls
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Telemetry Stats Strip */}
        <section
          data-reveal="telemetry"
          ref={(el) => {
            sectionRefs.current.telemetry = el;
          }}
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-all duration-700 ${
            visibleSections.telemetry ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-2'
          }`}
        >
          <div className="rounded-2xl p-5 sm:p-6 landing-glass grid grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 lg:divide-x divide-white/10">
            {[
              { value: '6+ Core Modules', sub: 'Unified student suite' },
              { value: '5-Day Order Sync', sub: 'SRM KTR rotation native' },
              { value: '75% Threshold Guard', sub: 'Instant margin tracking' },
              { value: 'Built for SRM KTR', sub: 'Installable offline PWA' },
            ].map((stat, idx) => (
              <div
                key={stat.value}
                className={`${idx > 0 ? 'pt-4 sm:pt-0 lg:pl-6' : ''}`}
              >
                <div className="font-mono text-base sm:text-lg font-bold tabular-nums text-white">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-400 mt-1">{stat.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Final CTA Banner */}
        <section
          data-reveal="cta"
          ref={(el) => {
            sectionRefs.current.cta = el;
          }}
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 transition-all duration-700 ${
            visibleSections.cta ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-2'
          }`}
        >
          <div className="relative overflow-hidden rounded-3xl p-8 sm:p-12 lg:p-14 border border-white/15 bg-gradient-to-br from-obsidian-900 via-indigo-950/80 to-violet-950/70 backdrop-blur-2xl shadow-2xl text-center">
            <div
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-[240px] rounded-full blur-[110px] opacity-35"
              style={{ background: 'radial-gradient(circle, #00F0FF 0%, #7C3AED 70%, transparent 100%)' }}
            />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-cyan-300">
                <Layers className="w-4 h-4" />
                <span>READY FOR LAUNCH</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white text-balance">
                Upgrade How You Navigate SRM KTR.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
                Step straight into verified past papers, smart grade calculators, unit checklists, and timed exam mode—completely free.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => onLaunchApp('home')}
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl text-sm sm:text-base font-bold text-obsidian-950 bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 hover:brightness-110 shadow-2xl shadow-cyan-500/25 transition-all hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <span>Enter CampusVault</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-obsidian-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center text-obsidian-950">
              <GraduationCap className="w-4 h-4" />
            </span>
            <span className="font-display font-bold text-sm text-white">CampusVault</span>
            <span className="font-mono text-[11px] text-slate-500">· SRM KTR</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400">
            <button onClick={() => onLaunchApp('home')} className="hover:text-cyan-300 transition-colors">
              Resource Vault
            </button>
            <button onClick={() => onLaunchApp('tools')} className="hover:text-cyan-300 transition-colors">
              Toolkit Hub
            </button>
            <button onClick={() => onLaunchApp('lab-manuals')} className="hover:text-cyan-300 transition-colors">
              Lab Manuals
            </button>
            <button onClick={() => onLaunchApp('calculators')} className="hover:text-cyan-300 transition-colors">
              Calculators
            </button>
            <button onClick={() => onLaunchApp('exam-prep')} className="hover:text-cyan-300 transition-colors">
              Exam Prep
            </button>
            <button onClick={() => onLaunchApp('timetable')} className="hover:text-cyan-300 transition-colors">
              Timetable
            </button>
          </div>

          <p className="text-xs text-slate-500 font-mono">
            © {new Date().getFullYear()} CampusVault · SRM KTR
          </p>
        </div>
      </footer>
    </div>
  );
};
