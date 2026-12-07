import React, { useEffect, useMemo, useState } from 'react';
import {
  Home,
  FileText,
  FlaskConical,
  BookOpen,
  CalendarClock,
  Lock,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Eye,
  Download,
  CheckCircle2,
  Bookmark,
  Share2,
  X,
  SlidersHorizontal,
  GraduationCap,
  Target,
  Calculator,
  Layers,
  Columns2,
  Search,
  ArrowLeft,
  Wrench,
} from 'lucide-react';
import { INITIAL_RESOURCES, SUBJECTS } from './data/resources';
import { AcademicResource, NavSection } from './types';
import { PreviewModal } from './components/PreviewModal';
import { TimetableView } from './components/TimetableView';
import { AdminDashboard } from './components/AdminDashboard';
import { ExamPrepView } from './components/ExamPrepView';
import { CalculatorsView } from './components/CalculatorsView';
import { StudyArenaView } from './components/StudyArenaView';
import { ComparePapersModal } from './components/ComparePapersModal';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LandingPage } from './components/LandingPage';
import { ActiveToolkitId, ToolsHubView } from './components/ToolsHubView';

const STORAGE_KEYS = {
  read: 'campusvault_read_ids',
  bookmarks: 'campusvault_bookmark_ids',
  theme: 'campusvault_theme',
};

function readStoredList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [showLanding, setShowLanding] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return !params.get('resource');
    } catch {
      return true;
    }
  });
  const [section, setSection] = useState<NavSection>('home');
  const [activeTool, setActiveTool] = useState<ActiveToolkitId>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) !== 'light';
    } catch {
      return true;
    }
  });

  const [resources, setResources] = useState<AcademicResource[]>(INITIAL_RESOURCES);
  const [readIds, setReadIds] = useState<string[]>(() => readStoredList(STORAGE_KEYS.read));
  const [bookmarkIds, setBookmarkIds] = useState<string[]>(() => readStoredList(STORAGE_KEYS.bookmarks));

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [semesterFilter, setSemesterFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [examTypeFilter, setExamTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Bookmarked' | 'Completed'>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'alpha'>('newest');

  // Modals & Toasts
  const [previewResource, setPreviewResource] = useState<AcademicResource | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareLeftId, setCompareLeftId] = useState<string | undefined>(undefined);
  const [commandOpen, setCommandOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Global Cmd+K / Ctrl+K shortcut for Quick Jump Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);



  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.read, JSON.stringify(readIds));
    } catch {
      // ignore
    }
  }, [readIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkIds));
    } catch {
      // ignore
    }
  }, [bookmarkIds]);

  // Global Cursor Flashlight Hover & Button Click Ripple effects
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const flashlightEl = document.getElementById('cursor-flashlight');
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    const handlePointerMove = (e: PointerEvent) => {
      if (flashlightEl && finePointer) {
        flashlightEl.style.setProperty('--fx', `${e.clientX}px`);
        flashlightEl.style.setProperty('--fy', `${e.clientY}px`);
        flashlightEl.style.opacity = '1';
      }
      const target = e.target as HTMLElement | null;
      const card = target?.closest('.glass-card') as HTMLElement | null;
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }
    };

    const handlePointerLeave = () => {
      if (flashlightEl) flashlightEl.style.opacity = '0';
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button') as HTMLButtonElement | null;
      if (!btn || btn.disabled) return;
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.1;
      const ripple = document.createElement('span');
      ripple.className = 'btn-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(ripple);
      const cleanup = () => ripple.remove();
      ripple.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 600);
    };

    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  // Deep-link ?resource=<id> auto-open
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get('resource');
    if (targetId) {
      const match = resources.find((r) => r.id === targetId);
      if (match) setPreviewResource(match);
    }
  }, [resources]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const toggleRead = (id: string) => {
    setReadIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleBookmark = (id: string) => {
    setBookmarkIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleShare = (res: AcademicResource) => {
    const url = `${window.location.origin}${window.location.pathname}?resource=${encodeURIComponent(res.id)}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    showToast(`Direct link copied for ${res.fileName}`);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser.trim() === 'admin' && adminPass === 'admin123') {
      setIsAdmin(true);
      setAdminLoginOpen(false);
      setAdminUser('');
      setAdminPass('');
      setAdminError('');
      setSection('admin');
      showToast('Admin session started');
    } else {
      setAdminError('Invalid credentials. Please check your username and password.');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSubjectFilter('All');
    setSemesterFilter('All');
    setYearFilter('All');
    setExamTypeFilter('All');
    setStatusFilter('All');
    setSortBy('newest');
  };

  const availableYears = useMemo(
    () => Array.from(new Set(resources.map((r) => r.year))).sort((a, b) => b - a),
    [resources]
  );

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources
      .filter((r) => {
        if (section === 'question-papers' && r.category !== 'Question Paper') return false;
        if (section === 'lab-manuals' && r.category !== 'Lab Manual') return false;
        if (section === 'syllabus' && r.category !== 'Syllabus') return false;
        if (subjectFilter !== 'All' && r.subjectCode !== subjectFilter) return false;
        if (semesterFilter !== 'All' && r.semester !== semesterFilter) return false;
        if (yearFilter !== 'All' && String(r.year) !== yearFilter) return false;
        if (examTypeFilter !== 'All' && r.examType !== examTypeFilter) return false;
        if (statusFilter === 'Bookmarked' && !bookmarkIds.includes(r.id)) return false;
        if (statusFilter === 'Completed' && !readIds.includes(r.id)) return false;
        if (q) {
          const hay = `${r.title} ${r.subjectName} ${r.subjectCode} ${r.fileName} ${r.examType} ${r.year}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return b.year - a.year || b.addedAt.localeCompare(a.addedAt);
        if (sortBy === 'oldest') return a.year - b.year || a.addedAt.localeCompare(b.addedAt);
        return a.title.localeCompare(b.title);
      });
  }, [
    resources,
    section,
    subjectFilter,
    semesterFilter,
    yearFilter,
    examTypeFilter,
    statusFilter,
    searchQuery,
    sortBy,
    bookmarkIds,
    readIds,
  ]);

  const navItems: Array<{ id: NavSection; label: string; shortLabel: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'All Resources', shortLabel: 'Home', icon: <Home className="w-4 h-4 shrink-0" /> },
    { id: 'tools', label: 'Toolkit Hub', shortLabel: 'Tools', icon: <Wrench className="w-4 h-4 shrink-0" /> },
    { id: 'question-papers', label: 'Question Papers', shortLabel: 'PYQs', icon: <FileText className="w-4 h-4 shrink-0" /> },
    { id: 'lab-manuals', label: 'Lab Manuals', shortLabel: 'Labs', icon: <FlaskConical className="w-4 h-4 shrink-0" /> },
    { id: 'syllabus', label: 'Syllabus Library', shortLabel: 'Syllabus', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
    { id: 'exam-prep', label: 'Exam Prep & Topics', shortLabel: 'Prep', icon: <Target className="w-4 h-4 shrink-0" /> },
    { id: 'calculators', label: 'GPA & Grade Lab', shortLabel: 'GPA Lab', icon: <Calculator className="w-4 h-4 shrink-0" /> },
    { id: 'study-arena', label: 'Study Arena', shortLabel: 'Arena', icon: <Layers className="w-4 h-4 shrink-0" /> },
    { id: 'timetable', label: 'Timetable (AO1)', shortLabel: 'Schedule', icon: <CalendarClock className="w-4 h-4 shrink-0" /> },
  ];

  const mobileNavItems = navItems.filter((item) =>
    ['home', 'tools', 'exam-prep', 'study-arena', 'timetable'].includes(item.id)
  );

  const showLibrary =
    section === 'home' || section === 'question-papers' || section === 'lab-manuals' || section === 'syllabus';

  const handleLaunchApp = (targetSection?: NavSection) => {
    if (targetSection) setSection(targetSection);
    setShowLanding(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnToLanding = () => {
    setShowLanding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (showLanding) {
    return (
      <>
        <LandingPage
          onLaunchApp={handleLaunchApp}
          resourceCount={resources.length}
          subjectCount={SUBJECTS.length}
        />
        <PWAInstallBanner />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 animate-fade-up">
      <div className="glass-mesh-bg" aria-hidden="true"><div className="glass-orb glass-orb-1" /><div className="glass-orb glass-orb-2" /><div className="glass-orb glass-orb-3" /></div>
      <div id="cursor-flashlight" aria-hidden="true" />
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col sticky top-0 h-screen border-r border-slate-200 dark:border-slate-800/90 glass-chrome relative z-10 transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          {!sidebarCollapsed && (
            <button
              onClick={handleReturnToLanding}
              className="flex items-center gap-2.5 min-w-0 text-left group"
              title="Back to Landing Page"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-extrabold tracking-tight truncate group-hover:text-indigo-500 transition-colors">CampusVault</h1>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 truncate">
                  SRM KTR Portal
                </p>
              </div>
            </button>
          )}
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <button
            onClick={() => setCommandOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 mb-2 rounded-xl text-xs font-medium bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-500/50 transition"
            title="Quick Jump (Ctrl+K)"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Search className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">Quick Jump</span>}
            </span>
            {!sidebarCollapsed && (
              <kbd className="text-[10px] font-mono text-slate-400">⌘K</kbd>
            )}
          </button>

          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === 'tools') setActiveTool(null);
                setSection(item.id);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition whitespace-nowrap ${
                section === item.id
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
              title={item.label}
            >
              {item.icon}
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
          <button
            onClick={handleReturnToLanding}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Return to Landing Page"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-500 shrink-0" />
            {!sidebarCollapsed && <span>Landing Page</span>}
          </button>
          <PWAInstallButton collapsed={sidebarCollapsed} />
          <button
            onClick={() => setDarkMode((d) => !d)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            {!sidebarCollapsed && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button
            onClick={() => (isAdmin ? setSection('admin') : setAdminLoginOpen(true))}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Lock className="w-4 h-4" />
            {!sidebarCollapsed && <span>{isAdmin ? 'Admin Console' : 'Admin Login'}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-20 md:pb-10">
        {/* Top Mobile Bar */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/90 dark:bg-navy-900/90 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={handleReturnToLanding}
            className="flex items-center gap-2 text-left"
            title="Back to Landing Page"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-extrabold leading-none">CampusVault</div>
              <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">SRM IST KTR</div>
            </div>
          </button>
          <div className="flex items-center gap-1.5">
            <PWAInstallButton compact />
            <button
              onClick={() => setCommandOpen(true)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300"
              aria-label="Quick search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => (isAdmin ? setSection('admin') : setAdminLoginOpen(true))}
              className="p-2 rounded-lg text-slate-500"
              aria-label="Admin login"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Hero Section Removed */}

          {/* Subject Quick Cards on Home */}
          {section === 'home' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SUBJECTS.map((sub) => {
                const count = resources.filter((r) => r.subjectCode === sub.code).length;
                const active = subjectFilter === sub.code;
                return (
                  <button
                    key={sub.code}
                    onClick={() => setSubjectFilter(active ? 'All' : sub.code)}
                    className={`text-left p-4 rounded-2xl glass-card transition-all hover:-translate-y-1 hover:shadow-xl ${
                      active ? 'ring-2 ring-indigo-500' : ''
                    }`}
                  >
                    <div className={`w-10 h-1.5 rounded-full bg-gradient-to-r ${sub.accent} mb-3`} />
                    <div className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">{sub.code}</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 line-clamp-2">
                      {sub.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                      {count} resource{count === 1 ? '' : 's'} available
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Library View */}
          {showLibrary && (
            <section className="space-y-4">
              {/* Filter Bar */}
              <div className="rounded-2xl p-4 glass-card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                    <span>
                      {section === 'home'
                        ? 'All Academic Resources'
                        : section === 'question-papers'
                        ? 'Previous-Year Question Papers'
                        : section === 'lab-manuals'
                        ? 'Lab Manuals'
                        : 'Syllabus Library'}
                    </span>
                    <span className="text-xs font-normal text-slate-500">({filteredResources.length})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setCompareLeftId(filteredResources[0]?.id);
                        setCompareOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      <Columns2 className="w-3.5 h-3.5 text-indigo-500" /> Compare Papers
                    </button>
                    <button
                      onClick={clearFilters}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter keyword..."
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  />
                  <select
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    <option value="All">All Subjects</option>
                    {SUBJECTS.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} ({s.shortName})
                      </option>
                    ))}
                  </select>
                  <select
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    <option value="All">All Years</option>
                    {availableYears.map((y) => (
                      <option key={y} value={String(y)}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <select
                    value={examTypeFilter}
                    onChange={(e) => setExamTypeFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    <option value="All">All Exam Types</option>
                    <option value="Internal Assessment">Internal Assessment</option>
                    <option value="Mid-Semester">Mid-Semester</option>
                    <option value="End-Semester">End-Semester</option>
                    <option value="Model Exam">Model Exam</option>
                    <option value="Supplementary">Supplementary</option>
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Bookmarked' | 'Completed')}
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    <option value="All">All Status</option>
                    <option value="Bookmarked">Bookmarked</option>
                    <option value="Completed">Completed / Read</option>
                  </select>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'alpha')}
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="oldest">Sort: Oldest</option>
                    <option value="alpha">Sort: Alphabetical</option>
                  </select>
                </div>
              </div>

              {/* Resource Cards */}
              {filteredResources.length === 0 ? (
                <div className="rounded-2xl p-10 text-center glass-card">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    No matching academic resources found.
                  </p>
                  <button
                    onClick={clearFilters}
                    className="mt-3 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredResources.map((res) => {
                    const isRead = readIds.includes(res.id);
                    const isBookmarked = bookmarkIds.includes(res.id);

                    return (
                      <article
                        key={res.id}
                        className="rounded-2xl p-4 glass-card flex flex-col justify-between gap-4 transition-all hover:-translate-y-1 hover:shadow-xl hover:border-indigo-500/40"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="px-2.5 py-0.5 text-[11px] font-mono font-bold rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                              {res.subjectCode}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {isRead && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                                  <CheckCircle2 className="w-3 h-3" /> Read
                                </span>
                              )}
                              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {res.format}
                              </span>
                            </div>
                          </div>

                          <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            {res.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {res.subjectName} • {res.semester}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                            <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
                              {res.examType}
                            </span>
                            <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
                              {res.year}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400 truncate max-w-[160px]">
                              {res.fileName}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setPreviewResource(res)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </button>
                            <a
                              href={res.fileUrl}
                              download={res.fileName}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              title="Download PDF"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => toggleRead(res.id)}
                              className={`p-1.5 rounded-lg transition ${
                                isRead
                                  ? 'text-emerald-500 bg-emerald-500/10'
                                  : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                              title="Mark as Read"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => toggleBookmark(res.id)}
                              className={`p-1.5 rounded-lg transition ${
                                isBookmarked
                                  ? 'text-amber-500 bg-amber-500/10'
                                  : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                              title="Bookmark"
                            >
                              <Bookmark className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleShare(res)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                              title="Copy Direct Link"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Timetable View */}
          {section === 'timetable' && (
            <TimetableView
              onSelectSubject={(code) => {
                setSubjectFilter(code);
                setSection('home');
              }}
            />
          )}

          {/* Exam Prep & Syllabus Mastery Tracker */}
          {section === 'exam-prep' && (
            <ExamPrepView
              resources={resources}
              onOpenResource={(res) => setPreviewResource(res)}
              onFilterBySubject={(code, keyword) => {
                setSubjectFilter(code);
                setSearchQuery(keyword || '');
                setSection('home');
              }}
            />
          )}

          {/* SRM Grade, GPA & Local Attendance Lab */}
          {section === 'calculators' && <CalculatorsView />}

          {/* Engineering & Study Toolkit Hub */}
          {section === 'tools' && (
            <ToolsHubView
              activeTool={activeTool}
              onSelectTool={setActiveTool}
              onNavigateSection={(target) => {
                setActiveTool(null);
                setSection(target);
              }}
            />
          )}

          {/* Study Arena (Flashcards + Timed Exam Mode) */}
          {section === 'study-arena' && (
            <StudyArenaView
              resources={resources}
              onOpenResource={(res) => setPreviewResource(res)}
            />
          )}


          {/* Admin Dashboard */}
          {section === 'admin' && isAdmin && (
            <AdminDashboard
              resources={resources}
              onAddResource={(r) => {
                setResources((prev) => [r, ...prev]);
                showToast(`Published ${r.fileName}`);
              }}
              onUpdateResource={(r) => {
                setResources((prev) => prev.map((x) => (x.id === r.id ? r : x)));
                showToast(`Updated ${r.title}`);
              }}
              onDeleteResource={(id) => {
                setResources((prev) => prev.filter((x) => x.id !== id));
                showToast('Document removed');
              }}
              onPreview={(r) => setPreviewResource(r)}
              onLogout={() => {
                setIsAdmin(false);
                setSection('home');
              }}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 flex items-center justify-around px-2 py-2 bg-white/95 dark:bg-navy-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800">
        {mobileNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              if (item.id === 'tools') setActiveTool(null);
              setSection(item.id);
            }}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-semibold ${
              section === item.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'
            }`}
          >
            {item.icon}
            <span className="truncate max-w-[58px]">{item.shortLabel}</span>
          </button>
        ))}
      </nav>

      {/* Preview Modal */}
      <PreviewModal
        resource={previewResource}
        onClose={() => setPreviewResource(null)}
        isRead={previewResource ? readIds.includes(previewResource.id) : false}
        isBookmarked={previewResource ? bookmarkIds.includes(previewResource.id) : false}
        onToggleRead={toggleRead}
        onToggleBookmark={toggleBookmark}
        onShare={handleShare}
        onCompare={(res) => {
          setPreviewResource(null);
          setCompareLeftId(res.id);
          setCompareOpen(true);
        }}
      />

      {/* Side-by-Side PDF Paper Comparator */}
      <ComparePapersModal
        open={compareOpen}
        resources={resources}
        initialLeftId={compareLeftId}
        onClose={() => setCompareOpen(false)}
      />

      {/* Global Ctrl+K Command Palette */}
      <CommandPaletteModal
        open={commandOpen}
        resources={resources}
        onClose={() => setCommandOpen(false)}
        onNavigate={(target) => setSection(target)}
        onOpenToolkit={(tool) => {
          setActiveTool(tool);
          setSection('tools');
        }}
        onOpenResource={(res) => setPreviewResource(res)}
        onSelectSubject={(code) => {
          setSubjectFilter(code);
          setSection('home');
        }}
        onOpenCompare={() => setCompareOpen(true)}
      />

      {/* Automatic App Install Notification Banner */}
      <PWAInstallBanner aboveBottomNav />

      {/* Offline Mode Connectivity Indicator */}
      <OfflineIndicator />

      {/* Admin Login Modal (never displays credentials) */}
      {adminLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl p-6 bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Admin Console Login</h3>
              <button onClick={() => setAdminLoginOpen(false)} className="p-1 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdminSubmit} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Username"
                value={adminUser}
                onChange={(e) => setAdminUser(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
              {adminError && <p className="text-xs text-rose-500">{adminError}</p>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Sign In
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
