import React, { useEffect, useState } from 'react';
import { X, Columns2, ArrowLeftRight, Download } from 'lucide-react';
import { AcademicResource } from '../types';

interface ComparePapersModalProps {
  open: boolean;
  resources: AcademicResource[];
  initialLeftId?: string;
  onClose: () => void;
}

export const ComparePapersModal: React.FC<ComparePapersModalProps> = ({
  open,
  resources,
  initialLeftId,
  onClose,
}) => {
  const defaultLeft = initialLeftId || resources.find((r) => r.subjectCode === '26MAB1001T')?.id || resources[0]?.id || '';
  const defaultRight =
    resources.find((r) => r.id !== defaultLeft && r.subjectCode === '26MAB1001T')?.id ||
    resources[1]?.id ||
    defaultLeft;

  const [leftId, setLeftId] = useState<string>(defaultLeft);
  const [rightId, setRightId] = useState<string>(defaultRight);

  useEffect(() => {
    if (!open) return;
    const nextLeft =
      initialLeftId ||
      resources.find((r) => r.subjectCode === '26MAB1001T')?.id ||
      resources[0]?.id ||
      '';
    const leftDocObj = resources.find((r) => r.id === nextLeft);
    const sameSubjectAlt = resources.find(
      (r) => r.id !== nextLeft && leftDocObj && r.subjectCode === leftDocObj.subjectCode
    );
    const nextRight =
      sameSubjectAlt?.id || resources.find((r) => r.id !== nextLeft)?.id || nextLeft;
    setLeftId(nextLeft);
    setRightId(nextRight);
  }, [open, initialLeftId, resources]);

  if (!open) return null;

  const leftDoc = resources.find((r) => r.id === leftId) || resources[0];
  const rightDoc = resources.find((r) => r.id === rightId) || resources[1] || resources[0];

  const swapPapers = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-7xl h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Columns2 className="w-5 h-5 text-indigo-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Side-by-Side Paper &amp; Syllabus Comparator
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compare two past papers to spot repeating SRM questions, or inspect a paper beside its official syllabus.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={swapPapers}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" /> Swap Sides
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close comparator"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dual Pane */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {[
            { label: 'Left Document', doc: leftDoc, value: leftId, onChange: setLeftId },
            { label: 'Right Document', doc: rightDoc, value: rightId, onChange: setRightId },
          ].map((pane) => (
            <div key={pane.label} className="flex flex-col min-h-0">
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <select
                  value={pane.value}
                  onChange={(e) => pane.onChange(e.target.value)}
                  aria-label={pane.label}
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {resources.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.subjectCode} · {r.title} ({r.year})
                    </option>
                  ))}
                </select>
                {pane.doc && (
                  <a
                    href={pane.doc.fileUrl}
                    download={pane.doc.fileName}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                    title={`Download ${pane.doc.fileName}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <div className="flex-1 min-h-0 bg-slate-100 dark:bg-slate-950">
                {pane.doc && (
                  <iframe
                    src={pane.doc.fileUrl}
                    title={pane.doc.title}
                    className="w-full h-full"
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
