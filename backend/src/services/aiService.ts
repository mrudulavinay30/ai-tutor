import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Model configurations
const EVAL_MODEL = 'gemini-1.5-flash'; // Or gemini-2.0-flash-exp if available
const CHAT_MODEL = 'gemini-1.5-flash';

/**
 * Enhanced evaluation schema for skills analysis
 */
const evaluationSchema = {
  type: SchemaType.OBJECT,
  properties: {
    score: { type: SchemaType.NUMBER, description: "Score from 0 to 100" },
    summary: { type: SchemaType.STRING, description: "Brief overall feedback" },
    line_comments: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          line: { type: SchemaType.NUMBER },
          comment: { type: SchemaType.STRING }
        },
        required: ["line", "comment"]
      }
    },
    next_steps: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING }
    },
    skills_assessment: {
      type: SchemaType.OBJECT,
      properties: {
        logic: { type: SchemaType.NUMBER, description: "0-100" },
        syntax: { type: SchemaType.NUMBER, description: "0-100" },
        optimization: { type: SchemaType.NUMBER, description: "0-100" },
        cleanliness: { type: SchemaType.NUMBER, description: "0-100" }
      },
      required: ["logic", "syntax", "optimization", "cleanliness"]
    }
  },
  required: ["score", "summary", "line_comments", "next_steps", "skills_assessment"]
};

/**
 * Get AI feedback on student code using Gemini
 */
export async function getCodeFeedback(code: string, challengeDescription: string, rubric: string) {
  const model = genAI.getGenerativeModel({
    model: EVAL_MODEL,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: evaluationSchema,
    },
  });

  const prompt = `You are an elite coding tutor at a world-class university.
Review this student's submission for the following challenge.

Challenge: ${challengeDescription}
Rubric: ${rubric}

Student code:
\`\`\`
${code}
\`\`\`

Analyze the code deeply. Consider time/space complexity, idiomatic patterns, and edge cases.
Evaluate their skills in Logic, Syntax, Optimization, and Cleanliness (0-100 each).`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text);
  } catch (err: any) {
    console.error('Gemini getCodeFeedback error:', err.message);
    return {
      score: 0,
      summary: 'Unable to generate AI feedback at this time.',
      line_comments: [],
      next_steps: ['Try submitting again.'],
      skills_assessment: { logic: 0, syntax: 0, optimization: 0, cleanliness: 0 }
    };
  }
}

/**
 * Streaming version of code feedback (simulated or using native stream)
 */
export async function getCodeFeedbackStream(code: string, challengeDescription: string, rubric: string) {
  const model = genAI.getGenerativeModel({ model: EVAL_MODEL });
  const prompt = `Review this code for: ${challengeDescription}. Rubric: ${rubric}. Code: ${code}. Provide JSON feedback.`;
  
  const result = await model.generateContentStream(prompt);
  return result.stream;
}

/**
 * Generate a new advanced challenge
 */
export async function generateChallenge(params: any) {
  const model = genAI.getGenerativeModel({
    model: EVAL_MODEL,
    generationConfig: { responseMimeType: "application/json" }
  });

  const prompt = `Generate a high-quality ${params.difficulty} level coding challenge for ${params.language} on the topic of ${params.topic}.
  Return JSON with title, problem_statement, constraints, examples, starter_code, reference_solution, time_complexity, space_complexity, and test_cases.`;

  const result = await model.generateContent(prompt);
  return JSON.parse(result.response.text());
}

/**
 * Get a hint for the user
 */
export async function getHint(code: string, challengeDescription: string, level: number = 1) {
  const model = genAI.getGenerativeModel({
    model: CHAT_MODEL,
    generationConfig: { responseMimeType: "application/json" }
  });

  const instructions = [
    "Conceptual nudge only.",
    "Logic breakdown without code.",
    "Edge case hint.",
    "Small code snippet fix."
  ];

  const prompt = `Challenge: ${challengeDescription}\nStudent Code: ${code}\nLevel: ${level}\nTask: ${instructions[level-1] || instructions[0]}\nReturn JSON: { "hint": "..." }`;

  const result = await model.generateContent(prompt);
  return JSON.parse(result.response.text());
}
