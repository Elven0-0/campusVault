// Safe mathematical expression parser, Matrix algebra solver (with steps),
// Numerical methods solver, Boolean expression evaluator, and 2-4 variable K-Map minimizer.

/* ============================================================================
   1. SAFE MATH EXPRESSION PARSER (Recursive Descent — No eval / Function)
============================================================================ */

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenizeMath(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.replace(/\s+/g, '');
  while (i < s.length) {
    const ch = s[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
        numStr += s[i++];
      }
      const val = parseFloat(numStr);
      if (Number.isNaN(val)) throw new Error(`Invalid number "${numStr}"`);
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let id = '';
      while (i < s.length && ((s[i] >= 'a' && s[i] <= 'z') || (s[i] >= 'A' && s[i] <= 'Z'))) {
        id += s[i++];
      }
      tokens.push({ type: 'id', value: id.toLowerCase() });
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}"`);
  }

  // Insert implicit multiplication (e.g. 2x -> 2*x, 2(x+1) -> 2*(x+1), x(x+1) -> x*(x+1))
  const out: Token[] = [];
  const fnNames = new Set(['sin', 'cos', 'tan', 'exp', 'log', 'ln', 'sqrt', 'abs']);
  for (let k = 0; k < tokens.length; k++) {
    const cur = tokens[k];
    if (out.length > 0) {
      const prev = out[out.length - 1];
      const prevIsVal =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'id' && !fnNames.has(prev.value));
      const curStartsVal = cur.type === 'id' || cur.type === 'lparen' || cur.type === 'num';
      if (prevIsVal && curStartsVal) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(cur);
  }
  return out;
}

export function evaluateMathExpr(expr: string, xVal: number): number {
  const tokens = tokenizeMath(expr);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (peek()?.type === 'op' && ((peek() as { value: string }).value === '+' || (peek() as { value: string }).value === '-')) {
      const op = (consume() as { value: string }).value;
      const right = parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parseUnary();
    while (peek()?.type === 'op' && ((peek() as { value: string }).value === '*' || (peek() as { value: string }).value === '/')) {
      const op = (consume() as { value: string }).value;
      const right = parseUnary();
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && ((peek() as { value: string }).value === '+' || (peek() as { value: string }).value === '-')) {
      const op = (consume() as { value: string }).value;
      const val = parseUnary();
      return op === '-' ? -val : val;
    }
    return parsePow();
  }

  function parsePow(): number {
    let base = parsePrimary();
    if (peek()?.type === 'op' && (peek() as { value: string }).value === '^') {
      consume();
      const exp = parseUnary();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('Unexpected end of expression');
    if (t.type === 'num') {
      consume();
      return t.value;
    }
    if (t.type === 'lparen') {
      consume();
      const val = parseAddSub();
      if (peek()?.type !== 'rparen') throw new Error('Missing closing parenthesis');
      consume();
      return val;
    }
    if (t.type === 'id') {
      consume();
      if (t.value === 'x') return xVal;
      if (t.value === 'pi') return Math.PI;
      if (t.value === 'e') return Math.E;
      if (peek()?.type === 'lparen') {
        consume();
        const arg = parseAddSub();
        if (peek()?.type !== 'rparen') throw new Error(`Missing ")" after ${t.value}`);
        consume();
        switch (t.value) {
          case 'sin': return Math.sin(arg);
          case 'cos': return Math.cos(arg);
          case 'tan': return Math.tan(arg);
          case 'exp': return Math.exp(arg);
          case 'ln': return Math.log(arg);
          case 'log': return Math.log10(arg);
          case 'sqrt': return Math.sqrt(arg);
          case 'abs': return Math.abs(arg);
          default: throw new Error(`Unknown function "${t.value}"`);
        }
      }
      throw new Error(`Unknown identifier "${t.value}"`);
    }
    throw new Error('Invalid expression syntax');
  }

  const result = parseAddSub();
  if (pos < tokens.length) throw new Error('Unexpected trailing token');
  return result;
}

export function numericalDerivative(expr: string, x: number): number {
  const h = 1e-6;
  return (evaluateMathExpr(expr, x + h) - evaluateMathExpr(expr, x - h)) / (2 * h);
}

/* ============================================================================
   2. MATRIX ALGEBRA ENGINE (Determinant, Inverse, Rank, Eigenvalues + Steps)
============================================================================ */

export interface MatrixAnalysisResult {
  determinant: number;
  detSteps: string[];
  rank: number;
  rrefMatrix: number[][];
  rankSteps: string[];
  inverse: number[][] | null;
  inverseSteps: string[];
  eigenvalues: string[];
  eigenNotes: string;
}

const EPS = 1e-9;

function fmtNum(n: number): string {
  if (Math.abs(n) < EPS) return '0';
  const rounded = Math.round(n * 10000) / 10000;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(4).replace(/\.?0+$/, '');
}

function minorMatrix(m: number[][], row: number, col: number): number[][] {
  return m
    .filter((_, r) => r !== row)
    .map((line) => line.filter((_, c) => c !== col));
}

function calcDet(m: number[][]): number {
  const n = m.length;
  if (n === 1) return m[0][0];
  if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  let sum = 0;
  for (let c = 0; c < n; c++) {
    sum += (c % 2 === 0 ? 1 : -1) * m[0][c] * calcDet(minorMatrix(m, 0, c));
  }
  return sum;
}

export function analyzeMatrix(matrix: number[][]): MatrixAnalysisResult {
  const n = matrix.length;
  const det = calcDet(matrix);
  const detSteps: string[] = [];

  if (n === 2) {
    detSteps.push(
      `det(A) = (${fmtNum(matrix[0][0])} × ${fmtNum(matrix[1][1])}) − (${fmtNum(matrix[0][1])} × ${fmtNum(matrix[1][0])})`
    );
    detSteps.push(
      `det(A) = ${fmtNum(matrix[0][0] * matrix[1][1])} − ${fmtNum(matrix[0][1] * matrix[1][0])} = ${fmtNum(det)}`
    );
  } else {
    const terms: string[] = [];
    for (let c = 0; c < n; c++) {
      const subDet = calcDet(minorMatrix(matrix, 0, c));
      const sign = c % 2 === 0 ? '+' : '−';
      terms.push(`${c === 0 ? '' : ` ${sign} `}${fmtNum(matrix[0][c])}·(${fmtNum(subDet)})`);
    }
    detSteps.push(`Cofactor expansion along Row 1: ${terms.join('')}`);
    detSteps.push(`det(A) = ${fmtNum(det)}`);
  }

  // Row Echelon Form for Rank
  const rref = matrix.map((r) => [...r]);
  const rankSteps: string[] = [];
  let lead = 0;
  for (let r = 0; r < n && lead < n; r++) {
    let i = r;
    while (Math.abs(rref[i][lead]) < EPS) {
      i++;
      if (i === n) {
        i = r;
        lead++;
        if (lead === n) break;
      }
    }
    if (lead === n) break;
    if (i !== r) {
      [rref[i], rref[r]] = [rref[r], rref[i]];
      rankSteps.push(`Swap R${r + 1} ↔ R${i + 1}`);
    }
    const pivot = rref[r][lead];
    if (Math.abs(pivot - 1) > EPS) {
      for (let c = 0; c < n; c++) rref[r][c] /= pivot;
      rankSteps.push(`R${r + 1} ← R${r + 1} / ${fmtNum(pivot)}`);
    }
    for (let k = 0; k < n; k++) {
      if (k !== r && Math.abs(rref[k][lead]) > EPS) {
        const factor = rref[k][lead];
        for (let c = 0; c < n; c++) rref[k][c] -= factor * rref[r][c];
        rankSteps.push(`R${k + 1} ← R${k + 1} − (${fmtNum(factor)})·R${r + 1}`);
      }
    }
    lead++;
  }

  const rank = rref.filter((row) => row.some((v) => Math.abs(v) > 1e-6)).length;
  if (rankSteps.length === 0) rankSteps.push('Matrix is already in Reduced Row Echelon Form.');

  // Gauss-Jordan Inverse
  let inverse: number[][] | null = null;
  const inverseSteps: string[] = [];
  if (Math.abs(det) < 1e-8) {
    inverseSteps.push('det(A) = 0, so the matrix is singular and has no inverse.');
  } else {
    const aug = matrix.map((row, r) => [
      ...row,
      ...Array.from({ length: n }, (_, c) => (r === c ? 1 : 0)),
    ]);
    for (let i = 0; i < n; i++) {
      let pivotRow = i;
      for (let r = i + 1; r < n; r++) {
        if (Math.abs(aug[r][i]) > Math.abs(aug[pivotRow][i])) pivotRow = r;
      }
      if (pivotRow !== i) {
        [aug[i], aug[pivotRow]] = [aug[pivotRow], aug[i]];
        inverseSteps.push(`Pivot swap: R${i + 1} ↔ R${pivotRow + 1}`);
      }
      const pVal = aug[i][i];
      for (let c = 0; c < 2 * n; c++) aug[i][c] /= pVal;
      inverseSteps.push(`Normalize pivot: R${i + 1} ← R${i + 1} / ${fmtNum(pVal)}`);

      for (let r = 0; r < n; r++) {
        if (r !== i && Math.abs(aug[r][i]) > EPS) {
          const f = aug[r][i];
          for (let c = 0; c < 2 * n; c++) aug[r][c] -= f * aug[i][c];
          inverseSteps.push(`Eliminate col ${i + 1}: R${r + 1} ← R${r + 1} − (${fmtNum(f)})·R${i + 1}`);
        }
      }
    }
    inverse = aug.map((row) => row.slice(n));
  }

  // Eigenvalues
  const eigenvalues: string[] = [];
  let eigenNotes = '';
  if (n === 2) {
    const tr = matrix[0][0] + matrix[1][1];
    const disc = tr * tr - 4 * det;
    eigenNotes = `Characteristic equation: λ² − (${fmtNum(tr)})λ + (${fmtNum(det)}) = 0`;
    if (disc >= 0) {
      const l1 = (tr + Math.sqrt(disc)) / 2;
      const l2 = (tr - Math.sqrt(disc)) / 2;
      eigenvalues.push(`λ₁ = ${fmtNum(l1)}`, `λ₂ = ${fmtNum(l2)}`);
    } else {
      const re = tr / 2;
      const im = Math.sqrt(-disc) / 2;
      eigenvalues.push(
        `λ₁ = ${fmtNum(re)} + ${fmtNum(im)}i`,
        `λ₂ = ${fmtNum(re)} − ${fmtNum(im)}i`
      );
    }
  } else if (n === 3) {
    // Characteristic polynomial: -λ³ + c1*λ² - c2*λ + det = 0 => λ³ - c1*λ² + c2*λ - det = 0
    const c1 = matrix[0][0] + matrix[1][1] + matrix[2][2];
    const m00 = matrix[1][1] * matrix[2][2] - matrix[1][2] * matrix[2][1];
    const m11 = matrix[0][0] * matrix[2][2] - matrix[0][2] * matrix[2][0];
    const m22 = matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
    const c2 = m00 + m11 + m22;
    eigenNotes = `Characteristic equation: λ³ − (${fmtNum(c1)})λ² + (${fmtNum(c2)})λ − (${fmtNum(det)}) = 0`;

    // Find one real root via Newton-Raphson + deflation
    const poly = (x: number) => x * x * x - c1 * x * x + c2 * x - det;
    const dpoly = (x: number) => 3 * x * x - 2 * c1 * x + c2;
    let r1 = c1 / 3;
    for (let iter = 0; iter < 80; iter++) {
      const f = poly(r1);
      const df = dpoly(r1);
      if (Math.abs(f) < 1e-11) break;
      r1 = Math.abs(df) > 1e-12 ? r1 - f / df : r1 + 0.37;
    }
    // Quadratic deflation: (λ - r1)(λ² + bλ + c)
    const b = r1 - c1;
    const c = r1 * b + c2;
    const disc = b * b - 4 * c;
    eigenvalues.push(`λ₁ = ${fmtNum(r1)}`);
    if (disc >= -1e-7) {
      const s = Math.sqrt(Math.max(0, disc));
      eigenvalues.push(`λ₂ = ${fmtNum((-b + s) / 2)}`, `λ₃ = ${fmtNum((-b - s) / 2)}`);
    } else {
      const re = -b / 2;
      const im = Math.sqrt(-disc) / 2;
      eigenvalues.push(
        `λ₂ = ${fmtNum(re)} + ${fmtNum(im)}i`,
        `λ₃ = ${fmtNum(re)} − ${fmtNum(im)}i`
      );
    }
  } else {
    eigenNotes = 'Trace sum Σλᵢ = ' + fmtNum(matrix.reduce((s, row, idx) => s + row[idx], 0));
    eigenvalues.push('Exact eigenvalues supported for 2×2 & 3×3 matrices');
  }

  return {
    determinant: det,
    detSteps,
    rank,
    rrefMatrix: rref,
    rankSteps,
    inverse,
    inverseSteps,
    eigenvalues,
    eigenNotes,
  };
}

/* ============================================================================
   3. BOOLEAN EXPRESSION EVALUATOR & TRUTH TABLE GENERATOR
============================================================================ */

export interface TruthTableResult {
  variables: string[];
  rows: Array<{ inputs: number[]; output: number; index: number }>;
  minterms: number[];
  maxterms: number[];
  canonicalSop: string;
  canonicalPos: string;
  minimizedSop: string;
  minimizedPos: string;
}

export function evaluateBooleanExpression(rawExpr: string): TruthTableResult {
  // Normalize synonyms: AND -> &, OR -> |, XOR -> ^, NOT -> !, + -> |, * or · -> &, ' -> postfix NOT
  let expr = rawExpr
    .replace(/\bXNOR\b/gi, '~^')
    .replace(/\bXOR\b/gi, '^')
    .replace(/\bNAND\b/gi, '~&')
    .replace(/\bNOR\b/gi, '~|')
    .replace(/\bAND\b/gi, '&')
    .replace(/\bOR\b/gi, '|')
    .replace(/\bNOT\b/gi, '!')
    .replace(/[·*]/g, '&')
    .replace(/\+/g, '|')
    .replace(/[~¬]/g, '!')
    .replace(/\s+/g, '');

  if (!expr) throw new Error('Enter a boolean expression such as (A & B) | (!A & C)');

  // Extract unique uppercase variables A-Z (up to 4 variables)
  const varSet = new Set<string>();
  for (const ch of expr) {
    if (/[A-Za-z]/.test(ch)) varSet.add(ch.toUpperCase());
  }
  const variables = Array.from(varSet).sort();
  if (variables.length === 0) throw new Error('Include at least one variable (A, B, C, D)');
  if (variables.length > 4) throw new Error('Supports up to 4 variables (A, B, C, D)');

  expr = expr.toUpperCase();

  // Insert implicit AND (e.g. AB -> A&B, A'B -> A'&B, A(B|C) -> A&(B|C), A!B -> A&!B)
  let normalized = '';
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (i > 0) {
      const prev = expr[i - 1];
      const prevEnd = /[A-Z01)']/.test(prev);
      const curStart = /[A-Z01(!]/.test(ch);
      if (prevEnd && curStart) normalized += '&';
    }
    normalized += ch;
  }

  const evalRow = (env: Record<string, number>): number => {
    let pos = 0;
    const peek = () => normalized[pos];

    function parseOr(): number {
      let left = parseXor();
      while (peek() === '|') {
        pos++;
        const right = parseXor();
        left = left | right;
      }
      return left;
    }

    function parseXor(): number {
      let left = parseAnd();
      while (peek() === '^') {
        pos++;
        const right = parseAnd();
        left = left ^ right;
      }
      return left;
    }

    function parseAnd(): number {
      let left = parseNot();
      while (peek() === '&') {
        pos++;
        const right = parseNot();
        left = left & right;
      }
      return left;
    }

    function parseNot(): number {
      if (peek() === '!') {
        pos++;
        return parseNot() ? 0 : 1;
      }
      return parsePostfix();
    }

    function parsePostfix(): number {
      let val = parseAtom();
      while (peek() === "'") {
        pos++;
        val = val ? 0 : 1;
      }
      return val;
    }

    function parseAtom(): number {
      const c = peek();
      if (!c) throw new Error('Unexpected end of boolean expression');
      if (c === '(') {
        pos++;
        const v = parseOr();
        if (peek() !== ')') throw new Error('Missing closing ")"');
        pos++;
        return v;
      }
      if (c === '0' || c === '1') {
        pos++;
        return Number(c);
      }
      if (/[A-Z]/.test(c)) {
        pos++;
        return env[c] ?? 0;
      }
      throw new Error(`Invalid symbol "${c}"`);
    }

    const out = parseOr();
    if (pos < normalized.length) throw new Error(`Unexpected token "${normalized[pos]}"`);
    return out;
  };

  const count = 1 << variables.length;
  const rows: TruthTableResult['rows'] = [];
  const minterms: number[] = [];
  const maxterms: number[] = [];

  for (let i = 0; i < count; i++) {
    const inputs: number[] = [];
    const env: Record<string, number> = {};
    for (let b = 0; b < variables.length; b++) {
      const bit = (i >> (variables.length - 1 - b)) & 1;
      inputs.push(bit);
      env[variables[b]] = bit;
    }
    const output = evalRow(env);
    rows.push({ inputs, output, index: i });
    if (output === 1) minterms.push(i);
    else maxterms.push(i);
  }

  const canonicalSop =
    minterms.length === 0
      ? '0'
      : minterms
          .map((m) =>
            variables
              .map((v, idx) => (((m >> (variables.length - 1 - idx)) & 1) ? v : `${v}'`))
              .join('')
          )
          .join(' + ');

  const canonicalPos =
    maxterms.length === 0
      ? '1'
      : maxterms
          .map(
            (m) =>
              `(${variables
                .map((v, idx) => (((m >> (variables.length - 1 - idx)) & 1) ? `${v}'` : v))
                .join(' + ')})`
          )
          .join(' · ');

  // Minimize via Quine-McCluskey solver below
  const cells = rows.map((r) => (r.output === 1 ? '1' : '0') as '0' | '1' | 'X');
  const kmap = solveKMap(variables.length as 2 | 3 | 4, cells, variables);

  return {
    variables,
    rows,
    minterms,
    maxterms,
    canonicalSop,
    canonicalPos,
    minimizedSop: kmap.sop,
    minimizedPos: kmap.pos,
  };
}

/* ============================================================================
   4. KARNAUGH MAP (2-4 VARIABLES) QUINE-McCLUSKEY MINIMIZER
============================================================================ */

export type KMapCellValue = '0' | '1' | 'X';

export interface KMapGroup {
  implicant: string;
  term: string;
  minterms: number[];
}

export interface KMapSolution {
  sop: string;
  pos: string;
  sopGroups: KMapGroup[];
  posGroups: KMapGroup[];
}

function toBin(n: number, bits: number): string {
  return n.toString(2).padStart(bits, '0');
}

function combinePatterns(a: string, b: string): string | null {
  let diff = 0;
  let out = '';
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) {
      out += a[i];
    } else {
      diff++;
      out += '-';
    }
  }
  return diff === 1 ? out : null;
}

function patternCovers(pattern: string, minterm: number): boolean {
  const b = toBin(minterm, pattern.length);
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] !== '-' && pattern[i] !== b[i]) return false;
  }
  return true;
}

function patternToTerm(pattern: string, vars: string[], isPos: boolean): string {
  const parts: string[] = [];
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === '-') continue;
    if (!isPos) {
      parts.push(pattern[i] === '1' ? vars[i] : `${vars[i]}'`);
    } else {
      parts.push(pattern[i] === '0' ? vars[i] : `${vars[i]}'`);
    }
  }
  if (parts.length === 0) return isPos ? '0' : '1';
  return isPos ? `(${parts.join(' + ')})` : parts.join('');
}

function minimizeBoolean(
  numVars: number,
  targetTerms: number[],
  dontCares: number[],
  vars: string[],
  isPos: boolean
): { expression: string; groups: KMapGroup[] } {
  const total = 1 << numVars;
  if (targetTerms.length === 0) {
    return { expression: isPos ? '1' : '0', groups: [] };
  }
  if (targetTerms.length + dontCares.length === total) {
    const allMinterms = Array.from({ length: total }, (_, i) => i);
    return {
      expression: isPos ? '0' : '1',
      groups: [{ implicant: '-'.repeat(numVars), term: isPos ? '0' : '1', minterms: allMinterms }],
    };
  }

  let current = Array.from(new Set([...targetTerms, ...dontCares])).map((m) => toBin(m, numVars));
  const primeImplicants = new Set<string>();

  while (current.length > 0) {
    const nextSet = new Set<string>();
    const combined = new Set<string>();
    for (let i = 0; i < current.length; i++) {
      for (let j = i + 1; j < current.length; j++) {
        const merged = combinePatterns(current[i], current[j]);
        if (merged) {
          nextSet.add(merged);
          combined.add(current[i]);
          combined.add(current[j]);
        }
      }
    }
    for (const pat of current) {
      if (!combined.has(pat)) primeImplicants.add(pat);
    }
    current = Array.from(nextSet);
  }

  const piList = Array.from(primeImplicants);
  const uncovered = new Set<number>(targetTerms);
  const selected = new Set<string>();

  // Step 1: Essential prime implicants
  let changed = true;
  while (changed) {
    changed = false;
    for (const m of Array.from(uncovered)) {
      const covering = piList.filter((p) => patternCovers(p, m));
      if (covering.length === 1) {
        const chosen = covering[0];
        selected.add(chosen);
        for (const u of Array.from(uncovered)) {
          if (patternCovers(chosen, u)) uncovered.delete(u);
        }
        changed = true;
      }
    }
  }

  // Step 2: Greedy set cover for remaining minterms (preferring largest groups / fewest literals)
  while (uncovered.size > 0) {
    let bestPi = '';
    let bestScore = -1;
    for (const pi of piList) {
      if (selected.has(pi)) continue;
      let cov = 0;
      for (const u of uncovered) {
        if (patternCovers(pi, u)) cov++;
      }
      const dashes = pi.split('').filter((c) => c === '-').length;
      const score = cov * 100 + dashes;
      if (cov > 0 && score > bestScore) {
        bestScore = score;
        bestPi = pi;
      }
    }
    if (!bestPi) break;
    selected.add(bestPi);
    for (const u of Array.from(uncovered)) {
      if (patternCovers(bestPi, u)) uncovered.delete(u);
    }
  }

  const groups: KMapGroup[] = Array.from(selected).map((implicant) => {
    const covered: number[] = [];
    for (let m = 0; m < total; m++) {
      if (patternCovers(implicant, m)) covered.push(m);
    }
    return {
      implicant,
      term: patternToTerm(implicant, vars, isPos),
      minterms: covered,
    };
  });

  const expression = isPos
    ? groups.map((g) => g.term).join(' · ')
    : groups.map((g) => g.term).join(' + ');

  return { expression, groups };
}

export function solveKMap(
  numVars: number,
  cells: KMapCellValue[],
  customVars?: string[]
): KMapSolution {
  const vars = customVars || ['A', 'B', 'C', 'D'].slice(0, numVars);
  const ones: number[] = [];
  const zeros: number[] = [];
  const dontCares: number[] = [];

  cells.forEach((v, idx) => {
    if (v === '1') ones.push(idx);
    else if (v === '0') zeros.push(idx);
    else dontCares.push(idx);
  });

  const sopRes = minimizeBoolean(numVars, ones, dontCares, vars, false);
  const posRes = minimizeBoolean(numVars, zeros, dontCares, vars, true);

  return {
    sop: sopRes.expression,
    pos: posRes.expression,
    sopGroups: sopRes.groups,
    posGroups: posRes.groups,
  };
}
