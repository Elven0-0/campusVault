import React, { useEffect, useState } from 'react';
import {
  Download,
  X,
  Share,
  MoreVertical,
  GraduationCap,
  CheckCircle2,
  MonitorDown,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const DISMISS_KEY = 'campusvault_install_banner_dismissed_session';

interface PWAInstallBannerProps {
  /** Whether the mobile bottom navigation bar is currently visible */
  aboveBottomNav?: boolean;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  aboveBottomNav = false,
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showGuide, setShowGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  // Show notification automatically shortly after the user opens the website
  useEffect(() => {
    if (isInstalled || dismissed) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [isInstalled, dismissed]);

  // Also ensure banner appears immediately if native beforeinstallprompt fires
  useEffect(() => {
    if (isInstallable && !isInstalled && !dismissed) {
      setVisible(true);
    }
  }, [isInstallable, isInstalled, dismissed]);

  if (isInstalled || (!visible && !showGuide)) {
    return null;
  }

  const handleDismiss = () => {
    setVisible(false);
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      try {
        const accepted = await install();
        if (accepted) {
          setVisible(false);
        }
      } finally {
        setInstalling(false);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {visible && (
        <div
          role="dialog"
          aria-label="Install CampusVault App"
          className={`no-print fixed z-50 left-3 right-3 sm:left-auto sm:right-5 sm:w-[375px] animate-fade-up ${
            aboveBottomNav ? 'bottom-20 md:bottom-5' : 'bottom-4 sm:bottom-5'
          }`}
        >
          <div className="rounded-2xl p-4 bg-slate-900/95 dark:bg-[#0B1022]/95 text-white backdrop-blur-xl border border-cyan-400/30 shadow-2xl shadow-black/50">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-violet-600 p-[1px] shrink-0 shadow-lg shadow-cyan-500/20">
                <div className="w-full h-full rounded-[11px] bg-slate-950 flex items-center justify-center text-cyan-300">
                  <GraduationCap className="w-5 h-5" />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-white leading-tight">
                    Install CampusVault App
                  </h3>
                  <button
                    onClick={handleDismiss}
                    className="p-1 -mr-1 -mt-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                    aria-label="Dismiss install notification"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Add CampusVault to your home screen for offline PDFs, instant launch, and full-screen study mode.
                </p>

                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={handleInstallClick}
                    disabled={installing}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 hover:brightness-110 transition-all shadow-md shadow-cyan-500/20 whitespace-nowrap disabled:opacity-60"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{installing ? 'Opening...' : 'Install App'}</span>
                  </button>
                  <button
                    onClick={handleDismiss}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    Not now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tailored Manual Install Guide (shown on iOS Safari or when native prompt is unavailable) */}
      {showGuide && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 bg-white dark:bg-[#0D1326] border border-slate-200 dark:border-white/10 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isIOS
                  ? 'Install on iPhone / iPad'
                  : isAndroid
                  ? 'Install on Android'
                  : 'Install CampusVault on Desktop'}
              </h3>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-4">
                <li>
                  Tap the <strong className="inline-flex items-center gap-1 text-slate-900 dark:text-white"><Share className="w-3.5 h-3.5" /> Share</strong> button in Safari&apos;s bottom bar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-slate-900 dark:text-white">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-slate-900 dark:text-white">Add</strong> to install CampusVault.
                </li>
              </ol>
            ) : isAndroid ? (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-4">
                <li>
                  Open CampusVault in <strong className="text-slate-900 dark:text-white">Google Chrome</strong>.
                </li>
                <li>
                  Tap the <strong className="inline-flex items-center gap-0.5 text-slate-900 dark:text-white"><MoreVertical className="w-3.5 h-3.5" /> Menu</strong> icon in the top-right corner.
                </li>
                <li>
                  Tap <strong className="text-slate-900 dark:text-white">Install app</strong> (or <strong className="text-slate-900 dark:text-white">Add to Home screen</strong>).
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-4">
                <li>
                  Look for the <strong className="inline-flex items-center gap-1 text-slate-900 dark:text-white"><MonitorDown className="w-3.5 h-3.5" /> Install</strong> icon on the right side of Chrome or Edge&apos;s address bar.
                </li>
                <li>
                  Or open the browser menu (<strong className="text-slate-900 dark:text-white">⋮</strong>) → <strong className="text-slate-900 dark:text-white">Cast, save, and share → Install page as app</strong>.
                </li>
              </ol>
            )}

            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Works offline once installed — zero app store needed.</span>
            </div>

            <button
              onClick={() => {
                setShowGuide(false);
                handleDismiss();
              }}
              className="w-full py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
