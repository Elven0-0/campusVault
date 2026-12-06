import React, { useMemo, useState } from 'react';
import { Cpu, Binary, Grid, Table as TableIcon, RotateCcw } from 'lucide-react';
import {
  evaluateBooleanExpression,
  KMapCellValue,
  solveKMap,
} from '../../utils/mathAndLogic';

/* ============================================================================
   1. LOGIC GATE SIMULATOR (Interactive SVG Gates + Live Truth Table)
============================================================================ */

type GateType = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';

const GATE_META: Record<
  GateType,
  {
    formula: string;
    desc: string;
    unary?: boolean;
    evalFn: (a: number, b: number) => number;
  }
> = {
  AND: { formula: 'Y = A · B', desc: 'Outputs 1 only when both inputs A and B are 1.', evalFn: (a, b) => a & b },
  OR: { formula: 'Y = A + B', desc: 'Outputs 1 when at least one input is 1.', evalFn: (a, b) => a | b },
  NOT: { formula: "Y = A'", desc: 'Inverts the single input signal A.', unary: true, evalFn: (a) => (a ? 0 : 1) },
  NAND: { formula: "Y = (A · B)'", desc: 'Universal gate: outputs 0 only when both inputs are 1.', evalFn: (a, b) => ((a & b) ? 0 : 1) },
  NOR: { formula: "Y = (A + B)'", desc: 'Universal gate: outputs 1 only when both inputs are 0.', evalFn: (a, b) => ((a | b) ? 0 : 1) },
  XOR: { formula: 'Y = A ⊕ B', desc: 'Outputs 1 when inputs A and B differ.', evalFn: (a, b) => a ^ b },
  XNOR: { formula: 'Y = (A ⊕ B)\'', desc: 'Equivalence gate: outputs 1 when inputs A and B are equal.', evalFn: (a, b) => ((a ^ b) ? 0 : 1) },
};

export const LogicGateSimulatorTool: React.FC = () => {
  const [gate, setGate] = useState<GateType>('XOR');
  const [inA, setInA] = useState<0 | 1>(1);
  const [inB, setInB] = useState<0 | 1>(0);

  const meta = GATE_META[gate];
  const output = meta.evalFn(inA, inB);

  const wireColor = (v: number) => (v === 1 ? '#06b6d4' : '#64748b');

  const truthRows = meta.unary
    ? [
        { a: 0, b: 0, y: meta.evalFn(0, 0) },
        { a: 1, b: 0, y: meta.evalFn(1, 0) },
      ]
    : [
        { a: 0, b: 0, y: meta.evalFn(0, 0) },
        { a: 0, b: 1, y: meta.evalFn(0, 1) },
        { a: 1, b: 0, y: meta.evalFn(1, 0) },
        { a: 1, b: 1, y: meta.evalFn(1, 1) },
      ];

  const hasBubble = gate === 'NOT' || gate === 'NAND' || gate === 'NOR' || gate === 'XNOR';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-500" />
            Logic Gate Simulator
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Toggle input signals to inspect live signal propagation, ANSI schematic symbols, and highlighted truth tables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(Object.keys(GATE_META) as GateType[]).map((g) => (
            <button
              key={g}
              onClick={() => setGate(g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors whitespace-nowrap ${
                gate === g
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Circuit Stage */}
        <div className="lg:col-span-7 rounded-2xl p-6 glass-card space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-bold font-mono text-slate-900 dark:text-white">
                {gate} Gate <span className="text-indigo-500 dark:text-cyan-400 ml-2">{meta.formula}</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{meta.desc}</p>
            </div>
            <div
              className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold border ${
                output === 1
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-600 dark:text-cyan-300'
                  : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
              }`}
            >
              OUT Y = {output}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-4 rounded-2xl bg-slate-950 border border-slate-800">
            {/* Input Switches */}
            <div className="flex sm:flex-col gap-3">
              <button
                onClick={() => setInA((v) => (v ? 0 : 1))}
                className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold border transition-all whitespace-nowrap ${
                  inA === 1
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_16px_rgba(6,182,212,0.3)]'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                }`}
              >
                Input A = {inA}
              </button>
              {!meta.unary && (
                <button
                  onClick={() => setInB((v) => (v ? 0 : 1))}
                  className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold border transition-all whitespace-nowrap ${
                    inB === 1
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_16px_rgba(6,182,212,0.3)]'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  Input B = {inB}
                </button>
              )}
            </div>

            {/* SVG Gate Schematic */}
            <svg viewBox="0 0 260 120" className="w-full max-w-[280px] h-28" aria-label={`${gate} gate schematic`}>
              {/* Input Wires */}
              {meta.unary ? (
                <line x1="15" y1="60" x2="88" y2="60" stroke={wireColor(inA)} strokeWidth="4" strokeLinecap="round" />
              ) : (
                <>
                  <line x1="15" y1="40" x2="90" y2="40" stroke={wireColor(inA)} strokeWidth="4" strokeLinecap="round" />
                  <line x1="15" y1="80" x2="90" y2="80" stroke={wireColor(inB)} strokeWidth="4" strokeLinecap="round" />
                </>
              )}

              {/* Output Wire */}
              <line
                x1={hasBubble ? 192 : 178}
                y1="60"
                x2="245"
                y2="60"
                stroke={wireColor(output)}
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Gate Body */}
              {gate === 'NOT' && (
                <polygon
                  points="88,26 88,94 172,60"
                  fill="#0f172a"
                  stroke="#818cf8"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              )}

              {(gate === 'AND' || gate === 'NAND') && (
                <path
                  d="M 88 26 L 136 26 A 34 34 0 0 1 136 94 L 88 94 Z"
                  fill="#0f172a"
                  stroke="#818cf8"
                  strokeWidth="3"
                />
              )}

              {(gate === 'OR' || gate === 'NOR' || gate === 'XOR' || gate === 'XNOR') && (
                <>
                  {(gate === 'XOR' || gate === 'XNOR') && (
                    <path
                      d="M 78 26 Q 94 60 78 94"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  )}
                  <path
                    d="M 88 26 Q 106 60 88 94 L 122 94 Q 160 94 178 60 Q 160 26 122 26 Z"
                    fill="#0f172a"
                    stroke="#818cf8"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {hasBubble && (
                <circle cx="183" cy="60" r="7" fill="#0f172a" stroke="#818cf8" strokeWidth="3" />
              )}

              <text x="128" y="64" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="700" fontFamily="monospace">
                {gate}
              </text>
            </svg>

            {/* Output LED */}
            <div className="flex flex-col items-center gap-1.5 px-3">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-mono text-lg font-extrabold border-2 transition-all ${
                  output === 1
                    ? 'bg-cyan-400/20 border-cyan-400 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.5)]'
                    : 'bg-slate-900 border-slate-700 text-slate-500'
                }`}
              >
                {output}
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {output === 1 ? 'HIGH (1)' : 'LOW (0)'}
              </span>
            </div>
          </div>
        </div>

        {/* Truth Table */}
        <div className="lg:col-span-5 rounded-2xl p-5 glass-card space-y-3">
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            Live Truth Table ({gate})
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-center font-mono text-xs tabular-nums">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                  <th className="py-2.5">A</th>
                  {!meta.unary && <th className="py-2.5">B</th>}
                  <th className="py-2.5 text-indigo-600 dark:text-cyan-400">Y ({gate})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {truthRows.map((row, idx) => {
                  const active = row.a === inA && (meta.unary || row.b === inB);
                  return (
                    <tr
                      key={idx}
                      onClick={() => {
                        setInA(row.a as 0 | 1);
                        if (!meta.unary) setInB(row.b as 0 | 1);
                      }}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? 'bg-indigo-600/15 dark:bg-cyan-500/15 font-bold'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-2.5 text-slate-900 dark:text-slate-100">{row.a}</td>
                      {!meta.unary && <td className="py-2.5 text-slate-900 dark:text-slate-100">{row.b}</td>}
                      <td
                        className={`py-2.5 font-bold ${
                          row.y === 1 ? 'text-emerald-600 dark:text-cyan-400' : 'text-slate-500'
                        }`}
                      >
                        {row.y}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Tip: Click any row in the truth table to apply those inputs directly to the circuit.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. BINARY OPERATIONS (Bitwise AND/OR/XOR/NAND/NOR/NOT + ADD/SUB/SHIFTS)
============================================================================ */

type BinOp = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR' | 'XNOR' | 'NOT' | 'ADD' | 'SUB' | 'SHL' | 'SHR';

export const BinaryOperationsTool: React.FC = () => {
  const [bits, setBits] = useState<4 | 8 | 16>(8);
  const [binA, setBinA] = useState('10110101');
  const [binB, setBinB] = useState('01101011');
  const [op, setOp] = useState<BinOp>('XOR');

  const sanitizeBin = (s: string) => s.replace(/[^01]/g, '').slice(0, bits) || '0';

  const calc = useMemo(() => {
    const mask = (1 << bits) - 1;
    const a = parseInt(sanitizeBin(binA), 2) & mask;
    const b = parseInt(sanitizeBin(binB), 2) & mask;
    let res = 0;
    let note = '';

    switch (op) {
      case 'AND': res = (a & b) & mask; break;
      case 'OR': res = (a | b) & mask; break;
      case 'XOR': res = (a ^ b) & mask; break;
      case 'NAND': res = (~(a & b)) & mask; break;
      case 'NOR': res = (~(a | b)) & mask; break;
      case 'XNOR': res = (~(a ^ b)) & mask; break;
      case 'NOT': res = (~a) & mask; note = "One's complement of A"; break;
      case 'ADD': {
        const rawSum = a + b;
        res = rawSum & mask;
        note = rawSum > mask ? `Carry-out = 1 (Full sum = ${rawSum})` : 'No unsigned overflow';
        break;
      }
      case 'SUB': {
        const rawDiff = a - b;
        res = (rawDiff + (1 << bits)) & mask;
        note = rawDiff < 0 ? `Borrow = 1 (Two's complement result: ${rawDiff})` : `Unsigned difference = ${rawDiff}`;
        break;
      }
      case 'SHL': res = (a << 1) & mask; note = 'Logical shift left by 1 bit'; break;
      case 'SHR': res = (a >>> 1) & mask; note = 'Logical shift right by 1 bit'; break;
    }

    const fmt = (n: number) => (n >>> 0).toString(2).padStart(bits, '0');
    return {
      a,
      b,
      res,
      aStr: fmt(a),
      bStr: fmt(b),
      resStr: fmt(res),
      note,
    };
  }, [binA, binB, op, bits]);

  const unaryOp = op === 'NOT' || op === 'SHL' || op === 'SHR';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Binary className="w-5 h-5 text-indigo-500" />
            Binary &amp; Bitwise Operations
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Bit-aligned AND, OR, XOR, NAND, NOR, XNOR, NOT, Shifts, and Binary Addition/Subtraction.
          </p>
        </div>

        <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {([4, 8, 16] as const).map((w) => (
            <button
              key={w}
              onClick={() => setBits(w)}
              className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold transition-colors ${
                bits === w
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {w}-bit
            </button>
          ))}
        </div>
      </div>

      {/* Operation Buttons */}
      <div className="flex flex-wrap gap-1.5">
        {(['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR', 'NOT', 'ADD', 'SUB', 'SHL', 'SHR'] as BinOp[]).map((item) => (
          <button
            key={item}
            onClick={() => setOp(item)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
              op === item
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-500'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl p-4 glass-card space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Operand A (Binary)</span>
            <span className="font-mono text-slate-500">Dec: {calc.a} · Hex: 0x{calc.a.toString(16).toUpperCase()}</span>
          </div>
          <input
            type="text"
            value={binA}
            onChange={(e) => setBinA(e.target.value.replace(/[^01]/g, '').slice(0, bits))}
            placeholder="Binary digits 0/1"
            className="w-full px-3.5 py-2.5 rounded-xl font-mono text-base font-bold tracking-widest bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        <div className={`rounded-2xl p-4 glass-card space-y-2 ${unaryOp ? 'opacity-45' : ''}`}>
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Operand B (Binary)</span>
            <span className="font-mono text-slate-500">Dec: {calc.b} · Hex: 0x{calc.b.toString(16).toUpperCase()}</span>
          </div>
          <input
            type="text"
            disabled={unaryOp}
            value={binB}
            onChange={(e) => setBinB(e.target.value.replace(/[^01]/g, '').slice(0, bits))}
            placeholder="Binary digits 0/1"
            className="w-full px-3.5 py-2.5 rounded-xl font-mono text-base font-bold tracking-widest bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* Bit-Aligned Computation Display */}
      <div className="rounded-2xl p-5 bg-slate-950 border border-slate-800 text-slate-100 space-y-3 overflow-x-auto">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold">Bit-Aligned Calculation ({bits}-bit)</span>
          {calc.note && <span className="font-mono text-cyan-400">{calc.note}</span>}
        </div>

        <div className="font-mono text-lg sm:text-xl tracking-[0.22em] tabular-nums space-y-1.5 inline-block min-w-full">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs tracking-normal text-slate-400 w-16">A</span>
            <span className="text-slate-200">{calc.aStr}</span>
          </div>
          {!unaryOp && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs tracking-normal text-indigo-400 font-bold w-16">{op} B</span>
              <span className="text-slate-200">{calc.bStr}</span>
            </div>
          )}
          <div className="border-t border-slate-700 pt-2 flex items-center justify-between gap-4">
            <span className="text-xs tracking-normal text-cyan-400 font-bold w-16">RESULT</span>
            <span className="text-cyan-400 font-extrabold">{calc.resStr}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex flex-wrap gap-4 text-xs font-mono text-slate-300">
          <span>Decimal: <strong className="text-white">{calc.res}</strong></span>
          <span>Hex: <strong className="text-white">0x{calc.res.toString(16).toUpperCase()}</strong></span>
          <span>Octal: <strong className="text-white">0o{calc.res.toString(8)}</strong></span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   3. K-MAP SOLVER (2–4 Variable Interactive Karnaugh Map + Minimal SOP/POS)
============================================================================ */

const GROUP_COLORS = [
  { bg: 'bg-cyan-500/20', border: 'border-cyan-400', dot: 'bg-cyan-400', text: 'text-cyan-600 dark:text-cyan-300' },
  { bg: 'bg-violet-500/20', border: 'border-violet-400', dot: 'bg-violet-400', text: 'text-violet-600 dark:text-violet-300' },
  { bg: 'bg-emerald-500/20', border: 'border-emerald-400', dot: 'bg-emerald-400', text: 'text-emerald-600 dark:text-emerald-300' },
  { bg: 'bg-amber-500/20', border: 'border-amber-400', dot: 'bg-amber-400', text: 'text-amber-600 dark:text-amber-300' },
  { bg: 'bg-rose-500/20', border: 'border-rose-400', dot: 'bg-rose-400', text: 'text-rose-600 dark:text-rose-300' },
  { bg: 'bg-sky-500/20', border: 'border-sky-400', dot: 'bg-sky-400', text: 'text-sky-600 dark:text-sky-300' },
];

const GRAY_2 = ['0', '1'];
const GRAY_4 = ['00', '01', '11', '10'];

export const KMapSolverTool: React.FC = () => {
  const [numVars, setNumVars] = useState<2 | 3 | 4>(4);
  const [cells, setCells] = useState<KMapCellValue[]>([
    '0', '1', '0', '1',
    '1', '1', '0', '1',
    '0', '0', '0', '0',
    '1', '1', 'X', '1',
  ]);
  const [groupMode, setGroupMode] = useState<'sop' | 'pos'>('sop');
  const [focusedGroupIdx, setFocusedGroupIdx] = useState<number | null>(null);

  const changeVars = (v: 2 | 3 | 4) => {
    setNumVars(v);
    setFocusedGroupIdx(null);
    if (v === 2) setCells(['0', '1', '1', '1']);
    else if (v === 3) setCells(['0', '1', '1', '0', '1', '1', '0', '1']);
    else {
      setCells([
        '0', '1', '0', '1',
        '1', '1', '0', '1',
        '0', '0', '0', '0',
        '1', '1', 'X', '1',
      ]);
    }
  };

  const toggleCell = (mintermIdx: number) => {
    setCells((prev) =>
      prev.map((c, idx) =>
        idx === mintermIdx ? (c === '0' ? '1' : c === '1' ? 'X' : '0') : c
      )
    );
  };

  const solution = useMemo(() => solveKMap(numVars, cells), [numVars, cells]);
  const activeGroups = groupMode === 'sop' ? solution.sopGroups : solution.posGroups;

  const rowLabels = numVars === 4 ? GRAY_4 : GRAY_2;
  const colLabels = numVars === 2 ? GRAY_2 : GRAY_4;
  const cornerLabel = numVars === 2 ? 'A \\ B' : numVars === 3 ? 'A \\ BC' : 'AB \\ CD';

  const getMintermIndex = (rBits: string, cBits: string) => parseInt(rBits + cBits, 2);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Grid className="w-5 h-5 text-indigo-500" />
            Karnaugh Map (K-Map) Solver
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click any cell to cycle 0 → 1 → X (Don&apos;t Care). Computes exact prime implicant groups and minimal SOP &amp; POS forms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {([2, 3, 4] as const).map((v) => (
              <button
                key={v}
                onClick={() => changeVars(v)}
                className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-colors ${
                  numVars === v
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {v} Vars
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setCells(Array.from({ length: 1 << numVars }, () => '0'));
              setFocusedGroupIdx(null);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Gray-Code Map */}
        <div className="lg:col-span-7 rounded-2xl p-5 glass-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Interactive Map (Gray Code Ordering)
            </span>
            <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => {
                  setGroupMode('sop');
                  setFocusedGroupIdx(null);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                  groupMode === 'sop' ? 'bg-indigo-600 text-white' : 'text-slate-500'
                }`}
              >
                SOP Groups
              </button>
              <button
                onClick={() => {
                  setGroupMode('pos');
                  setFocusedGroupIdx(null);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                  groupMode === 'pos' ? 'bg-indigo-600 text-white' : 'text-slate-500'
                }`}
              >
                POS Groups
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-2 font-mono">
              <thead>
                <tr>
                  <th className="text-xs font-bold text-slate-500 dark:text-slate-400 p-2 text-center w-20">
                    {cornerLabel}
                  </th>
                  {colLabels.map((c) => (
                    <th key={c} className="text-xs font-bold text-indigo-600 dark:text-cyan-400 p-2 text-center">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rowLabels.map((r) => (
                  <tr key={r}>
                    <th className="text-xs font-bold text-indigo-600 dark:text-cyan-400 p-2 text-center">
                      {r}
                    </th>
                    {colLabels.map((c) => {
                      const mIdx = getMintermIndex(r, c);
                      const val = cells[mIdx] || '0';
                      const coveringGroups = activeGroups
                        .map((g, gIdx) => ({ g, gIdx }))
                        .filter(({ g }) => g.minterms.includes(mIdx));

                      const isFocused =
                        focusedGroupIdx !== null &&
                        activeGroups[focusedGroupIdx]?.minterms.includes(mIdx);

                      const primaryColor =
                        coveringGroups.length > 0
                          ? GROUP_COLORS[
                              (focusedGroupIdx !== null && isFocused
                                ? focusedGroupIdx
                                : coveringGroups[0].gIdx) % GROUP_COLORS.length
                            ]
                          : null;

                      return (
                        <td key={c} className="p-0">
                          <button
                            onClick={() => toggleCell(mIdx)}
                            className={`relative w-full h-16 sm:h-20 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                              isFocused && primaryColor
                                ? `${primaryColor.bg} ${primaryColor.border} scale-[1.03] shadow-md`
                                : primaryColor && focusedGroupIdx === null
                                ? `${primaryColor.bg} ${primaryColor.border}`
                                : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                            }`}
                          >
                            <span className="absolute top-1.5 left-2 text-[10px] text-slate-400">
                              m{mIdx}
                            </span>
                            <span
                              className={`text-xl font-extrabold ${
                                val === '1'
                                  ? 'text-slate-900 dark:text-white'
                                  : val === 'X'
                                  ? 'text-amber-500'
                                  : 'text-slate-400 dark:text-slate-600'
                              }`}
                            >
                              {val}
                            </span>
                            {coveringGroups.length > 0 && (
                              <div className="absolute bottom-1.5 flex items-center gap-1">
                                {coveringGroups.map(({ gIdx }) => (
                                  <span
                                    key={gIdx}
                                    className={`w-2 h-2 rounded-full ${GROUP_COLORS[gIdx % GROUP_COLORS.length].dot}`}
                                  />
                                ))}
                              </div>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Minimal SOP/POS & Group Inspector */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl p-5 glass-card space-y-3">
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Minimal SOP (Sum of Products)
              </div>
              <div className="mt-1.5 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm font-bold text-cyan-400 break-words">
                F = {solution.sop}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Minimal POS (Product of Sums)
              </div>
              <div className="mt-1.5 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm font-bold text-violet-300 break-words">
                F = {solution.pos}
              </div>
            </div>
          </div>

          <div className="rounded-2xl p-5 glass-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {groupMode === 'sop' ? 'SOP Prime Implicant Groups' : 'POS Prime Implicant Groups'} ({activeGroups.length})
              </span>
              {focusedGroupIdx !== null && (
                <button
                  onClick={() => setFocusedGroupIdx(null)}
                  className="text-[11px] font-semibold text-indigo-500 hover:underline"
                >
                  Show All
                </button>
              )}
            </div>

            {activeGroups.length === 0 ? (
              <p className="text-xs text-slate-500">No groups formed for this configuration.</p>
            ) : (
              <div className="space-y-2">
                {activeGroups.map((g, idx) => {
                  const color = GROUP_COLORS[idx % GROUP_COLORS.length];
                  const selected = focusedGroupIdx === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setFocusedGroupIdx(selected ? null : idx)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        selected
                          ? `${color.bg} ${color.border}`
                          : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${color.dot}`} />
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                          {g.term}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                        {g.minterms.map((m) => `m${m}`).join(', ')}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. TRUTH TABLE GENERATOR (Expression → Truth Table, Minterms & Minimal Form)
============================================================================ */

export const TruthTableTool: React.FC = () => {
  const [expr, setExpr] = useState("(A & B) | (!A & C)");

  const parsed = useMemo(() => {
    try {
      return { data: evaluateBooleanExpression(expr), error: null };
    } catch (e) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid expression' };
    }
  }, [expr]);

  const examples = [
    { label: '2:1 Mux', expr: "(S' & A) | (S & B)" },
    { label: 'Full Adder Sum', expr: 'A ^ B ^ C' },
    { label: 'Majority (3-in)', expr: 'AB + BC + AC' },
    { label: '4-Var Logic', expr: "(A & B) | (!C & D)" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <TableIcon className="w-5 h-5 text-indigo-500" />
          Truth Table &amp; Boolean Simplifier
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Convert any Boolean expression (up to 4 variables) into its full truth table, minterms Σm, maxterms ΠM, and minimized SOP/POS forms.
        </p>
      </div>

      {/* Expression Input */}
      <div className="rounded-2xl p-5 glass-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-900 dark:text-white">
            Boolean Expression
          </label>
          <div className="flex flex-wrap gap-1.5">
            {examples.map((ex) => (
              <button
                key={ex.label}
                onClick={() => setExpr(ex.expr)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-indigo-500/15 hover:text-indigo-500 transition-colors"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="e.g. (A & B) | (!A & C) or A'B + BC"
          className="w-full px-4 py-3 rounded-xl font-mono text-base font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
          Operators supported: AND (&amp;, *, implicit AB), OR (|, +), NOT (!, ~, &apos;), XOR (^, XOR), parentheses ().
        </div>
      </div>

      {parsed.error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400">
          {parsed.error}
        </div>
      )}

      {parsed.data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Truth Table */}
          <div className="lg:col-span-6 rounded-2xl glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-center font-mono text-xs tabular-nums">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2.5 px-3 text-slate-400">m</th>
                    {parsed.data.variables.map((v) => (
                      <th key={v} className="py-2.5 px-3 font-bold text-slate-700 dark:text-slate-200">
                        {v}
                      </th>
                    ))}
                    <th className="py-2.5 px-3 font-bold text-indigo-600 dark:text-cyan-400">Output F</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                  {parsed.data.rows.map((row) => (
                    <tr
                      key={row.index}
                      className={
                        row.output === 1
                          ? 'bg-emerald-500/5 dark:bg-cyan-500/5'
                          : ''
                      }
                    >
                      <td className="py-2 px-3 text-slate-400">{row.index}</td>
                      {row.inputs.map((bit, bIdx) => (
                        <td key={bIdx} className="py-2 px-3 text-slate-800 dark:text-slate-200">
                          {bit}
                        </td>
                      ))}
                      <td
                        className={`py-2 px-3 font-bold ${
                          row.output === 1 ? 'text-emerald-600 dark:text-cyan-400' : 'text-slate-400'
                        }`}
                      >
                        {row.output}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Minterms, Maxterms, Minimized Forms */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl p-5 glass-card space-y-3">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Minimized SOP Form
                </div>
                <div className="mt-1 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm font-bold text-cyan-400">
                  F = {parsed.data.minimizedSop}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Minimized POS Form
                </div>
                <div className="mt-1 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm font-bold text-violet-300">
                  F = {parsed.data.minimizedPos}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-500">Minterms</div>
                  <div className="mt-1 font-mono text-xs font-bold text-slate-900 dark:text-white break-words">
                    Σm({parsed.data.minterms.join(', ') || '∅'})
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-500">Maxterms</div>
                  <div className="mt-1 font-mono text-xs font-bold text-slate-900 dark:text-white break-words">
                    ΠM({parsed.data.maxterms.join(', ') || '∅'})
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Canonical SOP
                </div>
                <div className="mt-1 p-2.5 rounded-lg bg-slate-100/70 dark:bg-slate-950/70 font-mono text-[11px] text-slate-700 dark:text-slate-300 break-words">
                  {parsed.data.canonicalSop}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
