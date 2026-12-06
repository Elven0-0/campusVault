import { GoogleGenAI } from '@google/genai';
import { AcademicResource, PracticeQuestion } from '../types';

function getGeminiApiKey(): string {
  const viteKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) || '';
  const processKey = typeof process !== 'undefined' && process.env?.GEMINI_API_KEY ? process.env.GEMINI_API_KEY : '';
  return (viteKey || processKey).trim();
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey().length > 0;
}

export async function summarizeStudyMaterial(resource: AcademicResource): Promise<{
  takeaways: string[];
  source: 'gemini' | 'fallback';
  notice?: string;
}> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return {
      source: 'fallback',
      notice: 'Gemini API key is not configured (set VITE_GEMINI_API_KEY or GEMINI_API_KEY). Showing structured topic takeaways.',
      takeaways: [
        `Focus area: ${resource.subjectName} (${resource.subjectCode}) — ${resource.category} (${resource.year}).`,
        `Core syllabus topics covered: ${resource.topics.join(', ')}.`,
        `Exam strategy: Prioritize high-weightage problems from ${resource.topics[0] || 'Unit 1'} and ${resource.topics[1] || 'Unit 2'}, verifying standard derivations and units.`,
        `Revision tip: Pair ${resource.fileName} with the official ${resource.subjectCode} syllabus to map questions to course outcomes.`,
      ],
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      'You are an SRM KTR academic study assistant. Provide 4 to 5 concise, high-yield bulleted Key Takeaways for the following resource.',
      `Title: ${resource.title}`,
      `Subject: ${resource.subjectName} (${resource.subjectCode})`,
      `Category: ${resource.category} | Exam Type: ${resource.examType} | Year: ${resource.year}`,
      `Description: ${resource.description}`,
      `Key Topics: ${resource.topics.join(', ')}`,
      'Return each takeaway on a new line starting with "- ".',
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text || '';
    const bullets = text
      .split('\n')
      .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter((line) => line.length > 0);

    if (bullets.length === 0) {
      throw new Error('Empty summary returned');
    }
    return { takeaways: bullets.slice(0, 6), source: 'gemini' };
  } catch (err) {
    return {
      source: 'fallback',
      notice: `Gemini request unavailable (${err instanceof Error ? err.message : 'network error'}). Showing offline topic takeaways.`,
      takeaways: [
        `${resource.subjectCode} (${resource.subjectName}): Review ${resource.topics.join(', ')}.`,
        `Document context: ${resource.description}`,
        'Practice step-by-step derivations and numerical problems under timed exam conditions.',
      ],
    };
  }
}

export async function generatePracticeQuestions(resource: AcademicResource): Promise<{
  questions: PracticeQuestion[];
  source: 'gemini' | 'fallback';
  notice?: string;
}> {
  const apiKey = getGeminiApiKey();
  const fallbackQuestions: PracticeQuestion[] = [
    {
      question: `Explain the core principles of ${resource.topics[0] || resource.subjectName} with a worked example relevant to ${resource.subjectCode}.`,
      difficulty: 'Easy',
      hints: [
        'Start by writing the standard definition and governing equations or syntax.',
        'Illustrate with a clean diagram or dry-run trace table.',
      ],
    },
    {
      question: `Solve a multi-step analytical problem combining ${resource.topics[1] || 'core concepts'} and ${resource.topics[2] || 'applications'} as typically tested in SRM KTR ${resource.examType} exams.`,
      difficulty: 'Medium',
      hints: [
        'Identify all given parameters and boundary conditions before substituting.',
        'Break the solution into intermediate milestones and double-check units/edge cases.',
      ],
    },
    {
      question: `Compare alternative approaches or edge-case behavior in ${resource.topics[resource.topics.length - 1] || resource.subjectName}, justifying efficiency and accuracy.`,
      difficulty: 'Hard',
      hints: [
        'State assumptions explicitly for each method.',
        'Evaluate trade-offs using a concrete numerical or algorithmic counterexample.',
      ],
    },
  ];

  if (!apiKey) {
    return {
      source: 'fallback',
      notice: 'Gemini API key is not configured. Showing curated practice prompts with step-by-step hints.',
      questions: fallbackQuestions,
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      `Generate 3 similar university exam practice questions for SRM KTR subject ${resource.subjectName} (${resource.subjectCode}) based on "${resource.title}" covering: ${resource.topics.join(', ')}.`,
      'Return valid JSON array only: [{"question":"...","difficulty":"Easy|Medium|Hard","hints":["step 1","step 2"]}].',
    ].join(' ');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const raw = (response.text || '').replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(raw) as PracticeQuestion[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('Invalid question JSON');
    }
    return { questions: parsed.slice(0, 3), source: 'gemini' };
  } catch (err) {
    return {
      source: 'fallback',
      notice: `Gemini request unavailable (${err instanceof Error ? err.message : 'parse error'}). Showing curated practice questions.`,
      questions: fallbackQuestions,
    };
  }
}
