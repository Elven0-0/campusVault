import React, { useState } from 'react';
import { Smartphone, X, Share, MoreVertical } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  collapsed?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  collapsed = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {compact ? (
        <button
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition whitespace-nowrap"
          aria-label="Install Android App"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Install</span>
        </button>
      ) : (
        <button
          onClick={handleClick}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-600/25 transition whitespace-nowrap"
          title="Install CampusVault App"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="truncate">Install App</span>}
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isIOS ? 'Install on iPhone / iPad' : 'Install CampusVault on Android'}
              </h3>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-4">
                <li>
                  Tap the <strong className="inline-flex items-center gap-1 text-slate-900 dark:text-white"><Share className="w-3.5 h-3.5" /> Share</strong> button in Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-slate-900 dark:text-white">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-slate-900 dark:text-white">Add</strong> to launch CampusVault full-screen.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-4">
                <li>
                  Open your live CampusVault URL directly in <strong className="text-slate-900 dark:text-white">Google Chrome</strong> on Android.
                </li>
                <li>
                  Tap the <strong className="inline-flex items-center gap-0.5 text-slate-900 dark:text-white"><MoreVertical className="w-3.5 h-3.5" /> Menu</strong> icon in the top-right corner.
                </li>
                <li>
                  Tap <strong className="text-slate-900 dark:text-white">Install app</strong> (or <strong className="text-slate-900 dark:text-white">Add to Home screen</strong>) to install it as a standalone Android app with offline support.
                </li>
              </ol>
            )}

            <button
              onClick={() => setShowGuide(false)}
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
