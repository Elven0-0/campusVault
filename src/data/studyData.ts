import { ExamCountdownItem, FlashcardItem, SubjectSyllabus } from '../types';

export const SUBJECT_SYLLABI: SubjectSyllabus[] = [
  {
    subjectCode: '26MAB1001T',
    units: [
      {
        unitNumber: 1,
        title: 'Matrices & Linear Systems',
        topics: [
          { id: 'cla-u1-1', title: 'Eigenvalues & Eigenvectors', keywords: ['Eigenvalues', 'Eigenvectors', 'Characteristic'], weightage: 'High' },
          { id: 'cla-u1-2', title: 'Cayley-Hamilton Theorem & Inverse', keywords: ['Cayley-Hamilton', 'Matrices'], weightage: 'High' },
          { id: 'cla-u1-3', title: 'Diagonalization & Orthogonal Reduction', keywords: ['Diagonalization', 'Orthogonal', 'Symmetric'], weightage: 'High' },
          { id: 'cla-u1-4', title: 'Quadratic Forms to Canonical Form', keywords: ['Quadratic', 'Canonical'], weightage: 'High' },
          { id: 'cla-u1-5', title: 'Rank & Consistency of Linear Systems', keywords: ['Rank', 'Consistency', 'Gaussian'], weightage: 'Core' },
        ],
      },
      {
        unitNumber: 2,
        title: 'Differential Calculus',
        topics: [
          { id: 'cla-u2-1', title: 'Curvature & Radius of Curvature', keywords: ['Curvature', 'Radius'], weightage: 'High' },
          { id: 'cla-u2-2', title: 'Centre of Curvature & Evolutes', keywords: ['Evolutes', 'Curvature'], weightage: 'Medium' },
          { id: 'cla-u2-3', title: 'Taylor & Maclaurin Series Expansion', keywords: ['Taylor', 'Series'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 3,
        title: 'Functions of Several Variables',
        topics: [
          { id: 'cla-u3-1', title: 'Partial Derivatives & Euler Theorem', keywords: ['Partial', 'Euler', 'Total Derivatives'], weightage: 'Core' },
          { id: 'cla-u3-2', title: 'Jacobians & Functional Dependence', keywords: ['Jacobian', 'Jacobians'], weightage: 'High' },
          { id: 'cla-u3-3', title: 'Maxima, Minima & Lagrange Multipliers', keywords: ['Maxima', 'Minima', 'Lagrange'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 4,
        title: 'Integral Calculus & Improper Integrals',
        topics: [
          { id: 'cla-u4-1', title: 'Improper Integrals & Convergence', keywords: ['Improper', 'Convergence'], weightage: 'Medium' },
          { id: 'cla-u4-2', title: 'Beta & Gamma Functions', keywords: ['Beta', 'Gamma'], weightage: 'High' },
          { id: 'cla-u4-3', title: 'Sequences, Infinite & Power Series Tests', keywords: ['Series', 'Sequences', 'Power Series'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 5,
        title: 'Multiple Integrals',
        topics: [
          { id: 'cla-u5-1', title: 'Double Integrals & Change of Order', keywords: ['Double', 'Change of Order'], weightage: 'High' },
          { id: 'cla-u5-2', title: 'Polar Coordinates & Change of Variables', keywords: ['Polar', 'Change of Variables'], weightage: 'Medium' },
          { id: 'cla-u5-3', title: 'Triple Integrals for Area & Volume', keywords: ['Triple', 'Area', 'Volume'], weightage: 'High' },
        ],
      },
    ],
  },
  {
    subjectCode: '26CSE1002J',
    units: [
      {
        unitNumber: 1,
        title: 'Problem Solving Basics & Data Types',
        topics: [
          { id: 'pps-u1-1', title: 'Flowcharts, Pseudocode & Algorithms', keywords: ['Flowcharts', 'Algorithms', 'Algorithm'], weightage: 'Core' },
          { id: 'pps-u1-2', title: 'Data Types, Operators & Precedence', keywords: ['Data Types', 'Operators'], weightage: 'Core' },
          { id: 'pps-u1-3', title: 'Formatted I/O & Type Conversions', keywords: ['Problem Solving', 'eLab'], weightage: 'Medium' },
        ],
      },
      {
        unitNumber: 2,
        title: 'Control Flow & Iteration',
        topics: [
          { id: 'pps-u2-1', title: 'Branching (if-else, switch-case)', keywords: ['Control', 'Control Flow'], weightage: 'Core' },
          { id: 'pps-u2-2', title: 'Looping Constructs & Pattern Problems', keywords: ['Looping', 'Control Statements'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 3,
        title: 'Arrays, Strings & Searching/Sorting',
        topics: [
          { id: 'pps-u3-1', title: '1D & 2D Arrays (Matrix Operations)', keywords: ['Arrays', '2D Arrays'], weightage: 'High' },
          { id: 'pps-u3-2', title: 'String Manipulation & Built-in Functions', keywords: ['Strings', 'String'], weightage: 'High' },
          { id: 'pps-u3-3', title: 'Linear/Binary Search & Sorting Algorithms', keywords: ['Search', 'Sorting'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 4,
        title: 'Functions, Recursion & Pointers',
        topics: [
          { id: 'pps-u4-1', title: 'Modular Functions & Parameter Passing', keywords: ['Functions'], weightage: 'Core' },
          { id: 'pps-u4-2', title: 'Recursion & Call Stack Tracing', keywords: ['Recursion'], weightage: 'High' },
          { id: 'pps-u4-3', title: 'Pointers, Pointer Arithmetic & Dynamic Memory', keywords: ['Pointers', 'Pointer', 'Dynamic Memory'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 5,
        title: 'Structures, Unions & File Handling',
        topics: [
          { id: 'pps-u5-1', title: 'Structures, Nested Structs & Unions', keywords: ['Structures', 'Unions'], weightage: 'High' },
          { id: 'pps-u5-2', title: 'File I/O Operations (Text & Binary)', keywords: ['File', 'File Handling', 'File Operations'], weightage: 'High' },
        ],
      },
    ],
  },
  {
    subjectCode: '26EEE1001T',
    units: [
      {
        unitNumber: 1,
        title: 'DC Circuits & Network Theorems',
        topics: [
          { id: 'eee-u1-1', title: 'Kirchhoff Laws (KVL & KCL)', keywords: ['Kirchhoff', 'KVL', 'KCL'], weightage: 'High' },
          { id: 'eee-u1-2', title: 'Mesh Current & Nodal Voltage Analysis', keywords: ['Mesh', 'Nodal'], weightage: 'High' },
          { id: 'eee-u1-3', title: 'Thevenin, Norton & Superposition Theorems', keywords: ['Thevenin', 'Norton'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 2,
        title: 'AC Fundamentals & Three-Phase Systems',
        topics: [
          { id: 'eee-u2-1', title: 'RMS/Average Values, Phasors & RLC Circuits', keywords: ['AC Fundamentals'], weightage: 'High' },
          { id: 'eee-u2-2', title: 'Three-Phase Star & Delta Connections', keywords: ['Three-Phase'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 3,
        title: 'Transformers & Electrical Machines',
        topics: [
          { id: 'eee-u3-1', title: 'Single-Phase Transformers (EMF & Efficiency)', keywords: ['Transformer', 'Transformers'], weightage: 'High' },
          { id: 'eee-u3-2', title: 'DC Motors, Generators & Induction Motors', keywords: ['DC Machines', 'Motors'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 4,
        title: 'Semiconductor Devices & Amplifiers',
        topics: [
          { id: 'eee-u4-1', title: 'PN Junction Diodes & Half/Full Wave Rectifiers', keywords: ['Diode', 'Diodes', 'Rectifier', 'Rectifiers'], weightage: 'High' },
          { id: 'eee-u4-2', title: 'BJT, MOSFET & Operational Amplifiers', keywords: ['BJT', 'MOSFET', 'Amplifiers'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 5,
        title: 'Electrical Installations & Safety',
        topics: [
          { id: 'eee-u5-1', title: 'House Wiring, MCB/ELCB & Earthing Systems', keywords: ['Wiring', 'Earthing', 'Installations'], weightage: 'Core' },
        ],
      },
    ],
  },
  {
    subjectCode: '26PYB1001J',
    units: [
      {
        unitNumber: 1,
        title: 'Statistical Foundations & Distributions',
        topics: [
          { id: 'sqci-u1-1', title: 'Maxwell-Boltzmann, Bose-Einstein & Fermi-Dirac', keywords: ['Statistical', 'Distributions'], weightage: 'High' },
          { id: 'sqci-u1-2', title: 'Probability Density & Expectation Values', keywords: ['Statistical'], weightage: 'Core' },
        ],
      },
      {
        unitNumber: 2,
        title: 'Quantum Mechanics Essentials',
        topics: [
          { id: 'sqci-u2-1', title: 'Wave-Particle Duality & Schrödinger Equation', keywords: ['Quantum Mechanics'], weightage: 'High' },
          { id: 'sqci-u2-2', title: 'Particle in a 1D Box & Quantum Tunneling', keywords: ['Quantum'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 3,
        title: 'Qubits, Superposition & Quantum Gates',
        topics: [
          { id: 'sqci-u3-1', title: 'Bloch Sphere, Dirac Bra-Ket Notation & Qubits', keywords: ['Qubits'], weightage: 'High' },
          { id: 'sqci-u3-2', title: 'Pauli (X,Y,Z), Hadamard & CNOT Gates', keywords: ['Quantum Gates', 'Qubits'], weightage: 'High' },
        ],
      },
      {
        unitNumber: 4,
        title: 'Entanglement & Quantum Algorithms',
        topics: [
          { id: 'sqci-u4-1', title: 'Bell States & Quantum Teleportation', keywords: ['Quantum'], weightage: 'Medium' },
          { id: 'sqci-u4-2', title: 'Deutsch-Jozsa & Grover Search Intuition', keywords: ['Computational Intelligence'], weightage: 'Medium' },
        ],
      },
      {
        unitNumber: 5,
        title: 'Computational Intelligence Models',
        topics: [
          { id: 'sqci-u5-1', title: 'Neural Perceptrons, Fuzzy Logic & Optimization', keywords: ['Computational Intelligence', 'Models'], weightage: 'High' },
        ],
      },
    ],
  },
];

export const INITIAL_FLASHCARDS: FlashcardItem[] = [
  // CLA
  {
    id: 'fc-cla-1',
    subjectCode: '26MAB1001T',
    unit: 'Unit 1 · Matrices',
    front: 'State the Cayley-Hamilton Theorem and its main exam application.',
    back: 'Every square matrix satisfies its own characteristic equation |A - λI| = 0. Used to compute A⁻¹ and higher powers like A⁴ without direct matrix inversion.',
    formula: 'p(A) = Aⁿ + c₁Aⁿ⁻¹ + ... + cₙI = 0',
  },
  {
    id: 'fc-cla-2',
    subjectCode: '26MAB1001T',
    unit: 'Unit 1 · Matrices',
    front: 'What are the two fundamental trace/determinant checks for Eigenvalues?',
    back: 'Sum of eigenvalues equals the trace (sum of main diagonal entries); product of eigenvalues equals det(A). Always verify both before computing eigenvectors.',
    formula: 'Σλᵢ = Tr(A)   |   Πλᵢ = det(A)',
  },
  {
    id: 'fc-cla-3',
    subjectCode: '26MAB1001T',
    unit: 'Unit 3 · Multivariable Calculus',
    front: 'Second derivative test for Maxima, Minima & Saddle points of f(x,y)?',
    back: 'Let r = f_xx, s = f_xy, t = f_yy at stationary point (f_x = f_y = 0). If rt - s² > 0 and r < 0 → Maximum; if rt - s² > 0 and r > 0 → Minimum; if rt - s² < 0 → Saddle point.',
    formula: 'Δ = rt - s²',
  },
  {
    id: 'fc-cla-4',
    subjectCode: '26MAB1001T',
    unit: 'Unit 4 · Integral Calculus',
    front: 'How are Beta and Gamma functions related?',
    back: 'The Beta function B(m, n) converts directly into Gamma functions, and Γ(1/2) = √π is frequently tested in SRM end-sem integrals.',
    formula: 'B(m, n) = Γ(m)Γ(n) / Γ(m + n)   |   Γ(n+1) = nΓ(n)',
  },
  // PPS
  {
    id: 'fc-pps-1',
    subjectCode: '26CSE1002J',
    unit: 'Unit 3 · Searching & Sorting',
    front: 'Time complexity comparison: Linear Search vs Binary Search.',
    back: 'Linear Search works on unsorted arrays in O(n). Binary Search requires a sorted array and halves the search space each step for O(log n) worst-case time.',
    formula: 'mid = low + (high - low) / 2',
  },
  {
    id: 'fc-pps-2',
    subjectCode: '26CSE1002J',
    unit: 'Unit 4 · Pointers & Memory',
    front: 'Key difference between malloc() and calloc() in C?',
    back: 'malloc(size) allocates a single uninitialized block containing garbage values. calloc(n, size) allocates n blocks and zero-initializes every byte. Both return void* and must be freed with free().',
    formula: 'int *p = (int *)calloc(n, sizeof(int));',
  },
  {
    id: 'fc-pps-3',
    subjectCode: '26CSE1002J',
    unit: 'Unit 5 · Structures & Unions',
    front: 'How does memory allocation differ between struct and union in C?',
    back: 'A struct allocates separate memory for every member (sum of sizes + padding). A union shares one memory block among all members (size equals the largest member).',
    formula: 'sizeof(union) = max(sizeof(members))',
  },
  {
    id: 'fc-pps-4',
    subjectCode: '26CSE1002J',
    unit: 'Unit 5 · File Handling',
    front: 'Common C file opening modes in fopen()?',
    back: '"r" opens existing file for reading; "w" creates/truncates for writing; "a" appends to end without erasing; "r+" reads & writes existing file. Always check if fp == NULL.',
    formula: 'FILE *fp = fopen("data.txt", "r");',
  },
  // EEE
  {
    id: 'fc-eee-1',
    subjectCode: '26EEE1001T',
    unit: 'Unit 1 · Network Theorems',
    front: 'Steps to find the Thevenin Equivalent across load terminals A-B?',
    back: '1) Remove load R_L. 2) Find open-circuit voltage V_th across A-B. 3) Deactivate independent sources (short voltage sources, open current sources) to find R_th. 4) Load current I_L = V_th / (R_th + R_L).',
    formula: 'I_L = V_th / (R_th + R_L)',
  },
  {
    id: 'fc-eee-2',
    subjectCode: '26EEE1001T',
    unit: 'Unit 2 · Three-Phase AC',
    front: 'Line vs Phase voltage & current in Star (Y) and Delta (Δ) connections?',
    back: 'In Star (Y): V_L = √3·V_ph and I_L = I_ph. In Delta (Δ): V_L = V_ph and I_L = √3·I_ph. Total balanced active power in both is P = √3·V_L·I_L·cos(φ).',
    formula: 'P = √3 · V_L · I_L · cos(φ)',
  },
  {
    id: 'fc-eee-3',
    subjectCode: '26EEE1001T',
    unit: 'Unit 3 · Transformers',
    front: 'Write the EMF equation of a single-phase transformer.',
    back: 'Induced RMS EMF depends on supply frequency f (Hz), number of turns N, and maximum core flux Φ_m (Webers). Condition for maximum efficiency: Iron Loss = Copper Loss.',
    formula: 'E = 4.44 · f · N · Φ_m',
  },
  {
    id: 'fc-eee-4',
    subjectCode: '26EEE1001T',
    unit: 'Unit 4 · Electronics',
    front: 'Ideal Op-Amp Golden Rules & Inverting Amplifier gain formula?',
    back: 'Zero input current into both terminals and virtual short (V₊ = V₋) under negative feedback. For an inverting amplifier with input resistor R₁ and feedback resistor R_f:',
    formula: 'V_out / V_in = - (R_f / R₁)',
  },
  // SQCI
  {
    id: 'fc-sqci-1',
    subjectCode: '26PYB1001J',
    unit: 'Unit 2 · Quantum Mechanics',
    front: 'Energy eigenvalues for a particle in a 1D infinite potential well of width L?',
    back: 'Energy is quantized with quantum number n = 1, 2, 3... Notice the zero-point energy (n=1) is non-zero, consistent with the Heisenberg Uncertainty Principle.',
    formula: 'E_n = (n² · h²) / (8 · m · L²)',
  },
  {
    id: 'fc-sqci-2',
    subjectCode: '26PYB1001J',
    unit: 'Unit 3 · Qubits & Gates',
    front: 'Normalization condition of a qubit state |ψ⟩ = α|0⟩ + β|1⟩?',
    back: 'The squared magnitudes of complex probability amplitudes α and β must sum to 1. Measuring in the computational basis yields |0⟩ with probability |α|² and |1⟩ with probability |β|².',
    formula: '|α|² + |β|² = 1',
  },
  {
    id: 'fc-sqci-3',
    subjectCode: '26PYB1001J',
    unit: 'Unit 3 · Qubits & Gates',
    front: 'What does the Hadamard Gate (H) do to basis states |0⟩ and |1⟩?',
    back: 'It puts a computational basis state into an equal superposition: H|0⟩ = (|0⟩ + |1⟩)/√2 and H|1⟩ = (|0⟩ - |1⟩)/√2. Applying H twice returns the original state (H² = I).',
    formula: 'H = (1/√2) [[1, 1], [1, -1]]',
  },
];

export function getDefaultExamCountdowns(): ExamCountdownItem[] {
  const addDays = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };
  return [
    {
      id: 'exam-cla-ct',
      title: 'CLA Cycle Test',
      subjectCode: '26MAB1001T',
      date: addDays(9),
      examType: 'CT-2',
    },
    {
      id: 'exam-pps-lab',
      title: 'PPS eLab Practical Evaluation',
      subjectCode: '26CSE1002J',
      date: addDays(14),
      examType: 'Lab Practical',
    },
    {
      id: 'exam-eee-sem',
      title: 'EEE End-Semester Exam',
      subjectCode: '26EEE1001T',
      date: addDays(28),
      examType: 'End-Semester',
    },
    {
      id: 'exam-sqci-sem',
      title: 'SQCI End-Semester Exam',
      subjectCode: '26PYB1001J',
      date: addDays(32),
      examType: 'End-Semester',
    },
  ];
}
