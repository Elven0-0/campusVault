import React, { useMemo, useState } from 'react';
import { Copy, Check, RotateCcw, Calculator, Grid3X3, Sigma } from 'lucide-react';
import {
  analyzeMatrix,
  evaluateMathExpr,
  numericalDerivative,
} from '../../utils/mathAndLogic';

/* ============================================================================
   1. NUMBER CONVERTER (Binary, Octal, Decimal, Hex + Two's Complement + Steps)
============================================================================ */

function groupBits(bin: string): string {
  const padded = bin.padStart(Math.ceil(bin.length / 4) * 4, '0');
  return padded.replace(/(.{4})(?=.)/g, '$1 ');
}

function toTwosComplement(val: number, bits: 8 | 16 | 32): { bin: string; inRange: boolean } {
  const min = -(2 ** (bits - 1));
  const max = 2 ** (bits - 1) - 1;
  if (val < min || val > max) {
    return { bin: 'Out of signed range', inRange: false };
  }
  const unsigned = val < 0 ? (2 ** bits) + val : val;
  return { bin: groupBits((unsigned >>> 0).toString(2).padStart(bits, '0').slice(-bits)), inRange: true };
}

function getDivisionSteps(n: number, base: number): string[] {
  if (!Number.isInteger(n) || n < 0) return [];
  if (n === 0) return [`0 ÷ ${base} = 0  (rem 0)`];
  const digits = '0123456789ABCDEF';
  const steps: string[] = [];
  let cur = n;
  let guard = 0;
  while (cur > 0 && guard < 24) {
    const q = Math.floor(cur / base);
    const r = cur % base;
    steps.push(`${cur} ÷ ${base} = ${q}  (rem ${digits[r]})`);
    cur = q;
    guard++;
  }
  return steps;
}

export const NumberConverterTool: React.FC = () => {
  const [decStr, setDecStr] = useState('42');
  const [binStr, setBinStr] = useState('101010');
  const [octStr, setOctStr] = useState('52');
  const [hexStr, setHexStr] = useState('2A');
  const [bitWidth, setBitWidth] = useState<8 | 16 | 32>(8);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const syncFromValue = (val: number, skip?: 'dec' | 'bin' | 'oct' | 'hex') => {
    const sign = val < 0 ? '-' : '';
    const abs = Math.abs(Math.trunc(val));
    if (skip !== 'dec') setDecStr(String(Math.trunc(val)));
    if (skip !== 'bin') setBinStr(sign + abs.toString(2));
    if (skip !== 'oct') setOctStr(sign + abs.toString(8));
    if (skip !== 'hex') setHexStr(sign + abs.toString(16).toUpperCase());
    setError(null);
  };

  const handleBaseChange = (base: 2 | 8 | 10 | 16, raw: string) => {
    const cleaned = raw.trim().replace(/\s+/g, '');
    if (base === 10) setDecStr(raw);
    if (base === 2) setBinStr(raw);
    if (base === 8) setOctStr(raw);
    if (base === 16) setHexStr(raw.toUpperCase());

    if (cleaned === '' || cleaned === '-') {
      setError(null);
      return;
    }

    const regexMap: Record<number, RegExp> = {
      2: /^-?[01]+$/,
      8: /^-?[0-7]+$/,
      10: /^-?[0-9]+$/,
      16: /^-?[0-9a-fA-F]+$/,
    };
    if (!regexMap[base].test(cleaned)) {
      setError(`Invalid base-${base} character in "${cleaned}"`);
      return;
    }
    const parsed = parseInt(cleaned, base);
    if (!Number.isSafeInteger(parsed)) {
      setError('Number exceeds safe 53-bit integer range');
      return;
    }
    const skipMap = { 2: 'bin', 8: 'oct', 10: 'dec', 16: 'hex' } as const;
    syncFromValue(parsed, skipMap[base]);
  };

  const numericValue = useMemo(() => {
    const n = parseInt(decStr.trim(), 10);
    return Number.isNaN(n) ? 0 : n;
  }, [decStr]);

  const twosComp = useMemo(() => toTwosComplement(numericValue, bitWidth), [numericValue, bitWidth]);
  const binSteps = useMemo(() => getDivisionSteps(Math.abs(numericValue), 2), [numericValue]);
  const hexSteps = useMemo(() => getDivisionSteps(Math.abs(numericValue), 16), [numericValue]);

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1400);
  };

  const presets = [
    { label: '42', val: 42 },
    { label: '255 (0xFF)', val: 255 },
    { label: '1024', val: 1024 },
    { label: '-13 (Signed)', val: -13 },
    { label: '0xCAFE', val: 0xcafe },
  ];

  const fields = [
    { id: 'dec', label: 'Decimal (Base 10)', value: decStr, base: 10 as const, placeholder: 'e.g. 42' },
    { id: 'bin', label: 'Binary (Base 2)', value: binStr, base: 2 as const, placeholder: 'e.g. 101010' },
    { id: 'hex', label: 'Hexadecimal (Base 16)', value: hexStr, base: 16 as const, placeholder: 'e.g. 2A' },
    { id: 'oct', label: 'Octal (Base 8)', value: octStr, base: 8 as const, placeholder: 'e.g. 52' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calculator className="w-5 h-5 text-indigo-500" />
            Number System Converter
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Instant synchronized Binary, Octal, Decimal &amp; Hexadecimal conversion with Two&apos;s Complement and step-by-step division.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => syncFromValue(p.val)}
              className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-500 transition-colors whitespace-nowrap"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* 4 Synchronized Base Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.id} className="rounded-2xl p-4 glass-card space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {f.label}
              </label>
              <button
                onClick={() => copyText(f.id, f.value)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-indigo-500 transition-colors"
              >
                {copiedKey === f.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === f.id ? 'Copied' : 'Copy'}
              </button>
            </div>
            <input
              type="text"
              value={f.value}
              onChange={(e) => handleBaseChange(f.base, e.target.value)}
              placeholder={f.placeholder}
              className="w-full px-3.5 py-2.5 rounded-xl font-mono text-base font-semibold tabular-nums bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        ))}
      </div>

      {/* Bit-Level & Two's Complement Inspector */}
      <div className="rounded-2xl p-5 glass-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            Signed Representation &amp; Nibble Grouping
          </div>
          <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {([8, 16, 32] as const).map((w) => (
              <button
                key={w}
                onClick={() => setBitWidth(w)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold transition-colors ${
                  bitWidth === w
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {w}-bit
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {bitWidth}-bit Two&apos;s Complement
            </div>
            <div className={`mt-1.5 font-mono text-sm font-bold tabular-nums break-all ${twosComp.inRange ? 'text-indigo-600 dark:text-cyan-400' : 'text-amber-600 dark:text-amber-400'}`}>
              {twosComp.bin}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Nibble-Grouped Unsigned Magnitude
            </div>
            <div className="mt-1.5 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white break-all">
              {groupBits(Math.abs(numericValue).toString(2))}
            </div>
          </div>
        </div>
      </div>

      {/* Step-by-Step Conversion */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl p-5 glass-card space-y-2.5">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            Decimal → Binary Steps (Read Remainders Bottom-Up)
          </div>
          <div className="space-y-1 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 max-h-48 overflow-y-auto">
            {binSteps.map((s, idx) => (
              <div key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100/70 dark:bg-slate-950/70">
                {s}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl p-5 glass-card space-y-2.5">
          <div className="text-xs font-bold text-slate-900 dark:text-white">
            Decimal → Hexadecimal Steps (Read Remainders Bottom-Up)
          </div>
          <div className="space-y-1 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 max-h-48 overflow-y-auto">
            {hexSteps.map((s, idx) => (
              <div key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100/70 dark:bg-slate-950/70">
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. MATRIX CALCULATOR (Determinant, Inverse, Rank, Eigenvalues with Steps)
============================================================================ */

function fmtCell(v: number): string {
  if (Math.abs(v) < 1e-9) return '0';
  const r = Math.round(v * 1000) / 1000;
  return Number.isInteger(r) ? String(r) : r.toFixed(3).replace(/\.?0+$/, '');
}

const MATRIX_PRESETS: Record<number, { label: string; data: number[][] }[]> = {
  2: [
    { label: 'Invertible', data: [[4, 2], [1, 3]] },
    { label: 'Symmetric', data: [[5, 2], [2, 2]] },
    { label: 'Singular', data: [[2, 4], [1, 2]] },
  ],
  3: [
    { label: 'SRM Exam Sample', data: [[2, -1, 0], [-1, 2, -1], [0, -1, 2]] },
    { label: 'Invertible', data: [[1, 2, 3], [0, 1, 4], [5, 6, 0]] },
    { label: 'Singular (Rank 2)', data: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] },
  ],
  4: [
    { label: 'Invertible 4×4', data: [[2, 1, 0, 0], [1, 2, 1, 0], [0, 1, 2, 1], [0, 0, 1, 2]] },
    { label: 'Identity 4×4', data: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] },
  ],
};

export const MatrixCalculatorTool: React.FC = () => {
  const [size, setSize] = useState<2 | 3 | 4>(3);
  const [grid, setGrid] = useState<string[][]>(() =>
    MATRIX_PRESETS[3][0].data.map((row) => row.map(String))
  );
  const [activeTab, setActiveTab] = useState<'inverse' | 'det' | 'rank' | 'eigen'>('inverse');

  const changeSize = (nextSize: 2 | 3 | 4) => {
    setSize(nextSize);
    setGrid(MATRIX_PRESETS[nextSize][0].data.map((row) => row.map(String)));
  };

  const updateCell = (r: number, c: number, val: string) => {
    setGrid((prev) => prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? val : cell)) : row)));
  };

  const numericMatrix = useMemo(
    () =>
      grid.map((row) =>
        row.map((cell) => {
          const n = parseFloat(cell);
          return Number.isFinite(n) ? n : 0;
        })
      ),
    [grid]
  );

  const analysis = useMemo(() => analyzeMatrix(numericMatrix), [numericMatrix]);

  const transpose = useMemo(
    () =>
      Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => numericMatrix[c][r])
      ),
    [numericMatrix, size]
  );

  const trace = useMemo(
    () => numericMatrix.reduce((sum, row, i) => sum + row[i], 0),
    [numericMatrix]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Grid3X3 className="w-5 h-5 text-indigo-500" />
            Matrix Calculator
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Compute Determinant, Gauss-Jordan Inverse, Rank (RREF), Transpose, and Eigenvalues with full step-by-step operations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {([2, 3, 4] as const).map((n) => (
              <button
                key={n}
                onClick={() => changeSize(n)}
                className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-colors ${
                  size === n
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {n}×{n}
              </button>
            ))}
          </div>
          <button
            onClick={() =>
              setGrid(Array.from({ length: size }, () => Array.from({ length: size }, () => '0')))
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Zero
          </button>
        </div>
      </div>

      {/* Input Matrix + Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 rounded-2xl p-5 glass-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Input Matrix A ({size}×{size})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MATRIX_PRESETS[size].map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => setGrid(preset.data.map((r) => r.map(String)))}
                  className="px-2 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          >
            {grid.map((row, r) =>
              row.map((val, c) => (
                <input
                  key={`${r}-${c}`}
                  type="text"
                  inputMode="decimal"
                  value={val}
                  onChange={(e) => updateCell(r, c, e.target.value)}
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                  className="w-full py-2.5 px-2 text-center font-mono text-sm font-semibold tabular-nums rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ))
            )}
          </div>
        </div>

        {/* Key Scalar Readouts */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl p-4 glass-card">
            <div className="text-xs text-slate-500 dark:text-slate-400">Determinant det(A)</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-indigo-600 dark:text-cyan-400">
              {fmtCell(analysis.determinant)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {Math.abs(analysis.determinant) < 1e-8 ? 'Singular (Non-invertible)' : 'Non-singular (Invertible)'}
            </div>
          </div>

          <div className="rounded-2xl p-4 glass-card">
            <div className="text-xs text-slate-500 dark:text-slate-400">Matrix Rank ρ(A)</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {analysis.rank} <span className="text-xs font-normal text-slate-500">/ {size}</span>
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Nullity = {size - analysis.rank}
            </div>
          </div>

          <div className="rounded-2xl p-4 glass-card">
            <div className="text-xs text-slate-500 dark:text-slate-400">Trace Tr(A)</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {fmtCell(trace)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Sum of diagonal (Σλᵢ)</div>
          </div>

          <div className="rounded-2xl p-4 glass-card">
            <div className="text-xs text-slate-500 dark:text-slate-400">Eigenvalues</div>
            <div className="mt-1.5 space-y-0.5 font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {analysis.eigenvalues.map((ev, i) => (
                <div key={i}>{ev}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Step-by-Step Result Tabs */}
      <div className="rounded-2xl p-5 glass-card space-y-4">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3">
          {(
            [
              { id: 'inverse', label: 'Inverse (A⁻¹)' },
              { id: 'det', label: 'Determinant Steps' },
              { id: 'rank', label: 'Rank & RREF' },
              { id: 'eigen', label: 'Eigenvalues & Transpose' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'inverse' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mb-2.5">
                Inverse Matrix A⁻¹
              </div>
              {analysis.inverse ? (
                <div
                  className="grid gap-2 p-3 rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
                >
                  {analysis.inverse.map((row, r) =>
                    row.map((val, c) => (
                      <div
                        key={`${r}-${c}`}
                        className="py-2 px-1 text-center font-mono text-xs font-semibold tabular-nums rounded-lg bg-white dark:bg-slate-900 text-indigo-600 dark:text-cyan-400"
                      >
                        {fmtCell(val)}
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300">
                  Matrix is singular (det = 0), so A⁻¹ does not exist.
                </div>
              )}
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mb-2.5">
                Gauss-Jordan Elimination Steps
              </div>
              <ol className="space-y-1.5 font-mono text-xs text-slate-600 dark:text-slate-300 max-h-56 overflow-y-auto">
                {analysis.inverseSteps.map((step, i) => (
                  <li key={i} className="px-2.5 py-1.5 rounded-lg bg-slate-100/70 dark:bg-slate-950/70">
                    <span className="text-slate-400 mr-2">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {activeTab === 'det' && (
          <div className="space-y-2">
            {analysis.detSteps.map((step, i) => (
              <div
                key={i}
                className="p-3 rounded-xl font-mono text-xs bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
              >
                {step}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'rank' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mb-2.5">
                Reduced Row Echelon Form (RREF)
              </div>
              <div
                className="grid gap-2 p-3 rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
              >
                {analysis.rrefMatrix.map((row, r) =>
                  row.map((val, c) => (
                    <div
                      key={`${r}-${c}`}
                      className="py-2 px-1 text-center font-mono text-xs font-semibold tabular-nums rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {fmtCell(val)}
                    </div>
                  ))
                )}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mb-2.5">
                Row Reduction Steps
              </div>
              <ol className="space-y-1.5 font-mono text-xs text-slate-600 dark:text-slate-300 max-h-56 overflow-y-auto">
                {analysis.rankSteps.map((step, i) => (
                  <li key={i} className="px-2.5 py-1.5 rounded-lg bg-slate-100/70 dark:bg-slate-950/70">
                    <span className="text-slate-400 mr-2">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {activeTab === 'eigen' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Characteristic Polynomial &amp; Eigenvalues
              </div>
              <div className="p-3 rounded-xl font-mono text-xs bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                {analysis.eigenNotes}
              </div>
              <div className="space-y-1.5">
                {analysis.eigenvalues.map((ev, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded-xl font-mono text-sm font-bold tabular-nums bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                  >
                    {ev}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mb-2.5">
                Transpose Matrix Aᵀ
              </div>
              <div
                className="grid gap-2 p-3 rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
              >
                {transpose.map((row, r) =>
                  row.map((val, c) => (
                    <div
                      key={`${r}-${c}`}
                      className="py-2 px-1 text-center font-mono text-xs font-semibold tabular-nums rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {fmtCell(val)}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   3. NUMERICAL METHODS (Newton-Raphson, Bisection, Simpson's 1/3, Trapezoidal)
============================================================================ */

type NumMethod = 'newton' | 'bisection' | 'simpson' | 'trapezoidal';

interface MethodOutput {
  headlineLabel: string;
  headlineValue: string;
  metaText: string;
  columns: string[];
  rows: string[][];
  error?: string;
}

export const NumericalMethodsTool: React.FC = () => {
  const [method, setMethod] = useState<NumMethod>('newton');
  const [expr, setExpr] = useState('x^3 - x - 2');
  const [derivExpr, setDerivExpr] = useState('');
  const [x0, setX0] = useState('1.5');
  const [aStr, setAStr] = useState('1');
  const [bStr, setBStr] = useState('2');
  const [tolStr, setTolStr] = useState('0.0001');
  const [nStr, setNStr] = useState('6');

  const applyMethodPreset = (m: NumMethod) => {
    setMethod(m);
    if (m === 'newton') {
      setExpr('x^3 - x - 2');
      setDerivExpr('3*x^2 - 1');
      setX0('1.5');
      setTolStr('0.0001');
    } else if (m === 'bisection') {
      setExpr('x^3 - x - 2');
      setAStr('1');
      setBStr('2');
      setTolStr('0.001');
    } else if (m === 'simpson') {
      setExpr('1 / (1 + x^2)');
      setAStr('0');
      setBStr('1');
      setNStr('6');
    } else {
      setExpr('1 / (1 + x^2)');
      setAStr('0');
      setBStr('1');
      setNStr('6');
    }
  };

  const result: MethodOutput = useMemo(() => {
    try {
      const f = (x: number) => evaluateMathExpr(expr, x);
      const tol = Math.max(1e-10, parseFloat(tolStr) || 1e-4);

      if (method === 'newton') {
        let cur = parseFloat(x0);
        if (!Number.isFinite(cur)) throw new Error('Enter a valid initial guess x₀');
        const rows: string[][] = [];
        let converged = false;

        for (let iter = 1; iter <= 25; iter++) {
          const fx = f(cur);
          const dfx = derivExpr.trim()
            ? evaluateMathExpr(derivExpr, cur)
            : numericalDerivative(expr, cur);
          if (!Number.isFinite(fx) || !Number.isFinite(dfx)) {
            throw new Error(`Function evaluated to NaN/Infinity at x = ${cur.toFixed(4)}`);
          }
          if (Math.abs(dfx) < 1e-12) {
            throw new Error(`Zero derivative encountered at iteration ${iter} (x = ${cur.toFixed(4)})`);
          }
          const next = cur - fx / dfx;
          const err = Math.abs(next - cur);
          rows.push([
            String(iter),
            cur.toFixed(6),
            fx.toFixed(6),
            dfx.toFixed(6),
            next.toFixed(6),
            err.toExponential(2),
          ]);
          cur = next;
          if (err < tol || Math.abs(f(cur)) < tol) {
            converged = true;
            break;
          }
        }

        return {
          headlineLabel: 'Approximate Root (x*)',
          headlineValue: cur.toFixed(6),
          metaText: `${converged ? 'Converged' : 'Stopped at 25 iterations'} · f(x*) = ${f(cur).toExponential(2)}`,
          columns: ['Iter', 'xₙ', 'f(xₙ)', "f'(xₙ)", 'xₙ₊₁', '|Δx|'],
          rows,
        };
      }

      if (method === 'bisection') {
        let a = parseFloat(aStr);
        let b = parseFloat(bStr);
        if (!Number.isFinite(a) || !Number.isFinite(b) || a >= b) {
          throw new Error('Ensure valid interval with a < b');
        }
        let fa = f(a);
        const fb = f(b);
        if (fa * fb > 0) {
          throw new Error(
            `f(a) = ${fa.toFixed(4)} and f(b) = ${fb.toFixed(4)} have the same sign. Choose [a, b] bracketing a root.`
          );
        }

        const rows: string[][] = [];
        let mid = (a + b) / 2;
        for (let iter = 1; iter <= 30; iter++) {
          mid = (a + b) / 2;
          const fm = f(mid);
          const halfWidth = (b - a) / 2;
          rows.push([
            String(iter),
            a.toFixed(5),
            b.toFixed(5),
            mid.toFixed(6),
            fm.toFixed(6),
            halfWidth.toExponential(2),
          ]);
          if (Math.abs(fm) < tol || halfWidth < tol) break;
          if (fa * fm < 0) {
            b = mid;
          } else {
            a = mid;
            fa = fm;
          }
        }

        return {
          headlineLabel: 'Bracketed Root (x*)',
          headlineValue: mid.toFixed(6),
          metaText: `${rows.length} bisections · f(x*) = ${f(mid).toExponential(2)}`,
          columns: ['Iter', 'a', 'b', 'Midpoint c', 'f(c)', '(b−a)/2'],
          rows,
        };
      }

      // Numerical Integration: Simpson's 1/3 or Trapezoidal
      const a = parseFloat(aStr);
      const b = parseFloat(bStr);
      let n = Math.max(2, Math.min(200, parseInt(nStr, 10) || 6));
      if (!Number.isFinite(a) || !Number.isFinite(b) || a >= b) {
        throw new Error('Ensure valid integration limits with a < b');
      }
      if (method === 'simpson' && n % 2 !== 0) {
        n += 1; // Simpson's 1/3 requires even n
      }
      const h = (b - a) / n;
      const rows: string[][] = [];
      let weightedSum = 0;

      for (let i = 0; i <= n; i++) {
        const xi = a + i * h;
        const yi = f(xi);
        if (!Number.isFinite(yi)) throw new Error(`Undefined f(x) at x = ${xi.toFixed(4)}`);
        let weight = 1;
        if (method === 'simpson') {
          weight = i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2;
        } else {
          weight = i === 0 || i === n ? 1 : 2;
        }
        const term = weight * yi;
        weightedSum += term;
        rows.push([String(i), xi.toFixed(5), yi.toFixed(6), String(weight), term.toFixed(6)]);
      }

      const integral = method === 'simpson' ? (h / 3) * weightedSum : (h / 2) * weightedSum;

      return {
        headlineLabel: method === 'simpson' ? "Simpson's 1/3 Integral" : 'Trapezoidal Integral',
        headlineValue: integral.toFixed(6),
        metaText: `n = ${n} subintervals · step size h = ${h.toFixed(5)} · formula: ${method === 'simpson' ? '(h/3)·Σwᵢyᵢ' : '(h/2)·Σwᵢyᵢ'}`,
        columns: ['i', 'xᵢ', 'yᵢ = f(xᵢ)', 'Weight wᵢ', 'wᵢ · yᵢ'],
        rows,
      };
    } catch (err) {
      return {
        headlineLabel: 'Solver Notice',
        headlineValue: '—',
        metaText: '',
        columns: [],
        rows: [],
        error: err instanceof Error ? err.message : 'Unable to compute expression',
      };
    }
  }, [method, expr, derivExpr, x0, aStr, bStr, tolStr, nStr]);

  const quickExprs =
    method === 'newton' || method === 'bisection'
      ? ['x^3 - x - 2', 'cos(x) - x', 'exp(x) - 3*x', 'x^2 - 5']
      : ['1 / (1 + x^2)', 'sin(x)', 'exp(x)', 'x^3 + 2*x'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sigma className="w-5 h-5 text-indigo-500" />
            Numerical Methods Lab
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Root finding (Newton–Raphson, Bisection) &amp; numerical integration (Simpson&apos;s 1/3, Trapezoidal) with full exam iteration tables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              { id: 'newton', label: 'Newton–Raphson' },
              { id: 'bisection', label: 'Bisection' },
              { id: 'simpson', label: "Simpson's 1/3" },
              { id: 'trapezoidal', label: 'Trapezoidal' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              onClick={() => applyMethodPreset(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                method === m.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls Card */}
      <div className="rounded-2xl p-5 glass-card space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Examples:</span>
          {quickExprs.map((q) => (
            <button
              key={q}
              onClick={() => {
                setExpr(q);
                setDerivExpr('');
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-indigo-500/15 hover:text-indigo-500 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Function f(x)
            </label>
            <input
              type="text"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              placeholder="e.g. x^3 - x - 2"
              className="w-full px-3 py-2 rounded-xl font-mono text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          {method === 'newton' ? (
            <>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  f&apos;(x) (optional, auto if empty)
                </label>
                <input
                  type="text"
                  value={derivExpr}
                  onChange={(e) => setDerivExpr(e.target.value)}
                  placeholder="Auto numerical"
                  className="w-full px-3 py-2 rounded-xl font-mono text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Initial Guess x₀
                </label>
                <input
                  type="text"
                  value={x0}
                  onChange={(e) => setX0(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl font-mono text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Tolerance ε
                </label>
                <input
                  type="text"
                  value={tolStr}
                  onChange={(e) => setTolStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl font-mono text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </>
          ) : (
            <>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Lower Limit a
                </label>
                <input
                  type="text"
                  value={aStr}
                  onChange={(e) => setAStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl font-mono text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Upper Limit b
                </label>
                <input
                  type="text"
                  value={bStr}
                  onChange={(e) => setBStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl font-mono text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {method === 'bisection'
                    ? 'Tolerance ε'
                    : method === 'simpson'
                    ? 'Subintervals n (even)'
                    : 'Subintervals n'}
                </label>
                <input
                  type="text"
                  value={method === 'bisection' ? tolStr : nStr}
                  onChange={(e) =>
                    method === 'bisection' ? setTolStr(e.target.value) : setNStr(e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-xl font-mono text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Result Banner + Iteration Table */}
      {result.error ? (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
          {result.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl p-5 glass-card flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {result.headlineLabel}
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums text-indigo-600 dark:text-cyan-400 mt-0.5">
                {result.headlineValue}
              </div>
            </div>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-300">
              {result.metaText}
            </div>
          </div>

          <div className="rounded-2xl glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70">
                    {result.columns.map((col) => (
                      <th
                        key={col}
                        className="px-4 py-2.5 text-xs font-bold font-mono text-slate-700 dark:text-slate-200 whitespace-nowrap"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/80 font-mono text-xs tabular-nums">
                  {result.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-2 whitespace-nowrap ${
                            cIdx === 0
                              ? 'font-bold text-slate-500 dark:text-slate-400'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
