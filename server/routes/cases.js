import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireVerifiedEmail } from '../middleware/auth.js';
import { openCase } from '../utils/caseOpening.js';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const cases = await prisma.case.findMany({
      include: {
        items: {
          include: {
            item: {
              select: {
                id: true,
                name: true,
                description: true,
                image: true,
                rarity: true,
              },
            },
          },
        },
      },
      orderBy: {
        price: 'asc',
      },
    });

    const formattedCases = cases.map((caseItem) => ({
      id: caseItem.id,
      name: caseItem.name,
      description: caseItem.description,
      price: parseFloat(caseItem.price.toString()),
      image: caseItem.image,
      rarity: caseItem.rarity,
      items: caseItem.items.map((ci) => ({
        ...ci.item,
        rarity: ci.rarity, 
        dropChance: parseFloat(ci.dropChance.toString()),
      })),
    }));

    res.json({
      cases: formattedCases,
    });
  } catch (error) {
    console.error('Get cases error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    res.status(500).json({ 
      error: 'Ошибка при получении кейсов',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

router.post('/:id/open', authenticateToken, requireVerifiedEmail, async (req, res) => {
  try {
    const { id: caseId } = req.params;
    const userId = req.user.id;

    const result = await openCase(userId, caseId);

    res.json({
      message: 'Кейс успешно открыт',
      item: result.item,
      newBalance: result.newBalance,
    });
  } catch (error) {
    console.error('Open case error:', error);
    
    if (error.message === 'Кейс не найден') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'Недостаточно средств') {
      return res.status(400).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Ошибка при открытии кейса' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const caseData = await prisma.case.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            item: {
              select: {
                id: true,
                name: true,
                description: true,
                image: true,
                rarity: true,
              },
            },
          },
        },
      },
    });

    if (!caseData) {
      return res.status(404).json({ error: 'Кейс не найден' });
    }

    const formattedCase = {
      id: caseData.id,
      name: caseData.name,
      description: caseData.description,
      price: parseFloat(caseData.price.toString()),
      image: caseData.image,
      rarity: caseData.rarity,
      items: caseData.items.map((ci) => ({
        ...ci.item,
        rarity: ci.rarity, // Редкость в этом конкретном кейсе
        dropChance: parseFloat(ci.dropChance.toString()),
      })),
    };

    res.json({
      case: formattedCase,
    });
  } catch (error) {
    console.error('Get case error:', error);
    res.status(500).json({ error: 'Ошибка при получении кейса' });
  }
});

export default router;

