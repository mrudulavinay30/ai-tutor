import express, { Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import authMiddleware, { AuthRequest } from '../middleware/auth';
import { getCodeFeedback, getCodeFeedbackStream } from '../services/aiService';
import { calculateStreak } from '../lib/streak';

const router = express.Router();

const submissionSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID'),
  challengeId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid challenge ID'),
  code: z.string().min(1, 'Code cannot be empty'),
  language: z.string().optional().default('javascript'),
  durationMs: z.number().int().optional().nullable(),
  timezoneOffset: z.number().int().optional().nullable()
});

router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { userId, challengeId, code, language, durationMs, timezoneOffset } = submissionSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
    if (!challenge) return res.status(404).json({ error: 'Challenge not found.' });

    // Get AI feedback (now includes skills assessment)
    const feedback = await getCodeFeedback(code, challenge.description, challenge.rubric);
    const score = feedback.score || 0;

    // Save submission
    const submission = await prisma.submission.create({
      data: {
        userId,
        challengeId,
        code,
        language,
        durationMs,
        aiFeedback: JSON.stringify(feedback),
        score,
      },
    });

    const now = new Date();
    let currentStreak = user.currentStreak || 0;
    if (score > 70) {
      currentStreak = calculateStreak(currentStreak, user.lastActiveDate, now, timezoneOffset);
    }

    let newFastestTime = user.fastestSolveTime;
    if (score > 90 && durationMs) {
      if (!newFastestTime || durationMs < newFastestTime) {
        newFastestTime = durationMs;
      }
    }

    // Update Skills Logic
    const currentSkills = JSON.parse(user.skills || '{}');
    const newAssessment = feedback.skills_assessment || { logic: 0, syntax: 0, optimization: 0, cleanliness: 0 };
    
    const updatedSkills = {
      logic: Math.max(currentSkills.logic || 0, newAssessment.logic),
      syntax: Math.max(currentSkills.syntax || 0, newAssessment.syntax),
      optimization: Math.max(currentSkills.optimization || 0, newAssessment.optimization),
      cleanliness: Math.max(currentSkills.cleanliness || 0, newAssessment.cleanliness),
    };

    // XP calculation
    const xpGained = Math.floor(score * (challenge.difficulty || 1) * 0.5);

    await prisma.user.update({
      where: { id: userId },
      data: {
        totalScore: { increment: score },
        xp: { increment: xpGained },
        currentStreak,
        lastActiveDate: score > 50 ? now : user.lastActiveDate,
        fastestSolveTime: newFastestTime,
        skills: JSON.stringify(updatedSkills),
        totalChallengesSolved: { increment: score > 70 ? 1 : 0 }
      }
    });

    await checkAndScaleLevel(userId, user.level, user.xp + xpGained);

    res.status(201).json({
      submission: {
        id: submission.id,
        score: submission.score,
        submittedAt: submission.submittedAt,
      },
      feedback,
      xpGained,
    });
  } catch (err: any) {
    if (err.issues) return res.status(400).json({ error: err.issues[0].message });
    console.error('Create submission error:', err);
    res.status(500).json({ error: 'Failed to submit code.' });
  }
});

async function checkAndScaleLevel(userId: string, currentLevel: number, currentXp: number) {
  // Simple level logic: Level 1 = 0, Level 2 = 1000, Level 3 = 2500, etc.
  const levels = [0, 1000, 2500, 5000, 10000, 25000];
  let newLevel = currentLevel;
  
  for (let i = levels.length - 1; i >= 0; i--) {
    if (currentXp >= levels[i]) {
      newLevel = i + 1;
      break;
    }
  }

  if (newLevel > currentLevel) {
    await prisma.user.update({
      where: { id: userId },
      data: { level: newLevel }
    });
  }
}

export default router;
