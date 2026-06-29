import express from 'express';
import prisma from '../lib/prisma';
import authMiddleware from '../middleware/auth';

const router = express.Router();

router.get('/leaderboard', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const users = await prisma.user.findMany({
      where: { totalScore: { gt: 0 } },
      orderBy: [
        { totalScore: 'desc' },
        { fastestSolveTime: 'asc' }
      ],
      select: {
        id: true,
        name: true,
        totalScore: true,
        currentStreak: true,
        level: true,
        fastestSolveTime: true,
        xp: true
      },
      skip,
      take: limit
    });

    const totalUsers = await prisma.user.count({
      where: { totalScore: { gt: 0 } }
    });

    res.json({
      users,
      totalPages: Math.ceil(totalUsers / limit),
      currentPage: page
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch leaderboard.' });
  }
});

router.get('/:id/progress', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, level: true, createdAt: true, xp: true, skills: true },
    });

    if (!user) return res.status(404).json({ error: 'User not found.' });

    const totalSubmissions = await prisma.submission.count({ where: { userId: id } });

    const scoreAgg = await prisma.submission.aggregate({
      where: { userId: id, score: { not: null } },
      _avg: { score: true },
      _max: { score: true },
    });

    const completedChallengesCount = await prisma.submission.groupBy({
      by: ['challengeId'],
      where: { userId: id, score: { gte: 70 } },
    });

    const totalChallenges = await prisma.challenge.count();

    const recentScores = await prisma.submission.findMany({
      where: { userId: id, score: { not: null } },
      orderBy: { submittedAt: 'asc' },
      take: 30,
      select: {
        score: true,
        submittedAt: true,
        challenge: { select: { title: true } },
      },
    });

    res.json({
      user,
      stats: {
        totalSubmissions,
        averageScore: Math.round(scoreAgg._avg.score || 0),
        highestScore: scoreAgg._max.score || 0,
        completedChallenges: completedChallengesCount.length,
        totalChallenges,
        xp: user.xp,
        skills: JSON.parse(user.skills || '{}')
      },
      recentScores: recentScores.map((s) => ({
        score: s.score,
        date: s.submittedAt,
        challenge: s.challenge?.title || 'Unknown',
      })),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch progress data.' });
  }
});

export default router;
