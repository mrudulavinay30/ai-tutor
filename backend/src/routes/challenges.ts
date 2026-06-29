import express, { Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import authMiddleware, { AuthRequest } from '../middleware/auth';
import { generateChallenge, getHint } from '../services/aiService';

const router = express.Router();

const generateChallengeSchema = z.object({
  language: z.enum(['C', 'C++', 'Java', 'JavaScript', 'Python']).optional().default('JavaScript'),
  difficulty: z.enum(['Beginner', 'Easy', 'Medium', 'Hard', 'Expert']).optional().default('Beginner'),
  topic: z.string().optional().default('arrays'),
  problemStyle: z.enum(['Algorithmic', 'Real-world', 'Debugging', 'Code Completion', 'Optimization']).optional().default('Algorithmic'),
});

const generationRates = new Map<string, number>();
const hintRates = new Map<string, number>();

router.get('/', async (req, res) => {
  try {
    const { difficulty, language } = req.query;
    const where: any = {};
    if (difficulty) {
      const diffNum = parseInt(difficulty as string, 10);
      if (!isNaN(diffNum)) where.difficulty = diffNum;
    }
    if (language) {
      where.language = (language as string).toLowerCase();
    }

    const challenges = await prisma.challenge.findMany({
      where,
      orderBy: [{ difficulty: 'asc' }, { title: 'asc' }],
    });

    res.json(challenges);
  } catch (err) {
    console.error('List challenges error:', err);
    res.status(500).json({ error: 'Failed to fetch challenges.' });
  }
});

router.post('/generate', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (userId) {
      const lastReq = generationRates.get(userId);
      if (lastReq && Date.now() - lastReq < 60000) {
        return res.status(429).json({ error: 'Please wait a minute before generating another challenge.' });
      }
      generationRates.set(userId, Date.now());
    }

    const validatedParams = generateChallengeSchema.parse(req.body);
    const generated = await generateChallenge(validatedParams);

    const difficultyMap: Record<string, number> = {
      'Beginner': 1, 'Easy': 2, 'Medium': 3, 'Hard': 4, 'Expert': 5,
    };

    const challenge = await prisma.challenge.create({
      data: {
        title: generated.title,
        description: generated.problem_statement,
        difficulty: difficultyMap[generated.difficulty] || 1,
        language: (generated.language || validatedParams.language).toLowerCase(),
        rubric: `Evaluate based on correctness, code quality, and efficiency. Expected complexity: ${generated.time_complexity}`,
        difficultyExplanation: generated.difficulty_explanation,
        topic: generated.topic,
        problemStyle: generated.problem_style,
        inputFormat: generated.input_format,
        outputFormat: generated.output_format,
        constraints: JSON.stringify(generated.constraints),
        examples: JSON.stringify(generated.examples),
        starterCode: generated.starter_code,
        referenceSolution: generated.reference_solution,
        timeComplexity: generated.time_complexity,
        spaceComplexity: generated.space_complexity,
        edgeCases: JSON.stringify(generated.edge_cases),
        hints: JSON.stringify(generated.hints),
        testCases: JSON.stringify(generated.test_cases),
        tags: generated.tags ? generated.tags.join(',') : '',
      }
    });

    res.status(201).json(challenge);
  } catch (err) {
    console.error('Generate challenge error:', err);
    res.status(500).json({ error: 'Failed to generate challenge.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const challenge = await prisma.challenge.findUnique({ where: { id: req.params.id } });
    if (!challenge) return res.status(404).json({ error: 'Challenge not found.' });
    res.json(challenge);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch challenge.' });
  }
});

router.post('/:id/hint', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const { code, level } = req.body;

    if (userId) {
      const rateKey = `${userId}-${id}`;
      const lastHint = hintRates.get(rateKey);
      if (lastHint && Date.now() - lastHint < 15000) { // Reduced to 15s for more "advanced" feel
        return res.status(429).json({ error: 'Wait a moment.' });
      }
      hintRates.set(rateKey, Date.now());
    }

    const challenge = await prisma.challenge.findUnique({ where: { id } });
    if (!challenge) return res.status(404).json({ error: 'Challenge not found.' });

    const hintRes = await getHint(code, challenge.description, level);
    res.json(hintRes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate hint.' });
  }
});

export default router;
