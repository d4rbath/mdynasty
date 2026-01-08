import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireVerifiedEmail } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

router.post('/activate', authenticateToken, requireVerifiedEmail, async (req, res) => {
  try {
    const { code } = req.body;
    const userId = req.user.id;

    if (!code || typeof code !== 'string' || code.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Промокод обязателен' 
      });
    }

    const codeUpper = code.toUpperCase().trim();

    const promoCode = await prisma.promoCode.findUnique({
      where: { code: codeUpper },
      include: {
        usedBy: {
          where: { userId }
        }
      }
    });

    if (!promoCode) {
      return res.status(400).json({ 
        error: 'Промокод не найден' 
      });
    }

    if (!promoCode.isActive) {
      return res.status(400).json({ 
        error: 'Промокод деактивирован' 
      });
    }

    if (promoCode.expiresAt && promoCode.expiresAt < new Date()) {
      return res.status(400).json({ 
        error: 'Срок действия промокода истек' 
      });
    }

    if (promoCode.maxUses && promoCode.usedCount >= promoCode.maxUses) {
      return res.status(400).json({ 
        error: 'Промокод больше не действителен' 
      });
    }

    if (promoCode.usedBy.length > 0) {
      return res.status(400).json({ 
        error: 'Вы уже использовали этот промокод' 
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.userPromoCode.create({
        data: {
          userId,
          promoCodeId: promoCode.id
        }
      });

      await tx.promoCode.update({
        where: { id: promoCode.id },
        data: {
          usedCount: { increment: 1 }
        }
      });

      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          balance: {
            increment: promoCode.coins
          }
        }
      });

      await tx.transaction.create({
        data: {
          userId,
          type: 'DEPOSIT',
          amount: promoCode.coins,
          description: `Активация промокода: ${promoCode.code}`
        }
      });

      return {
        newBalance: parseFloat(updatedUser.balance.toString()),
        coinsAdded: parseFloat(promoCode.coins.toString())
      };
    });

    res.json({
      success: true,
      message: 'Промокод успешно активирован',
      newBalance: result.newBalance,
      coinsAdded: result.coinsAdded
    });

  } catch (error) {
    console.error('Ошибка активации промокода:', error);
    
    if (error.code === 'P2002') {
      return res.status(400).json({ 
        error: 'Вы уже использовали этот промокод' 
      });
    }
    
    res.status(500).json({ error: 'Ошибка сервера при активации промокода' });
  }
});

router.get('/user/history', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const history = await prisma.userPromoCode.findMany({
      where: { userId },
      include: {
        promoCode: {
          select: {
            code: true,
            coins: true,
            description: true
          }
        }
      },
      orderBy: {
        usedAt: 'desc'
      }
    });

    const formattedHistory = history.map((record) => ({
      id: record.id,
      promoCode: {
        code: record.promoCode.code,
        coins: parseFloat(record.promoCode.coins.toString()),
        description: record.promoCode.description
      },
      usedAt: record.usedAt
    }));

    res.json(formattedHistory);
  } catch (error) {
    console.error('Ошибка получения истории:', error);
    res.status(500).json({ error: 'Ошибка получения истории промокодов' });
  }
});

router.get('/:code', authenticateToken, async (req, res) => {
  try {
    const { code } = req.params;
    const userId = req.user.id;
    const codeUpper = code.toUpperCase().trim();

    const promoCode = await prisma.promoCode.findUnique({
      where: { code: codeUpper },
      include: {
        usedBy: {
          where: { userId }
        }
      }
    });

    if (!promoCode) {
      return res.status(404).json({ 
        error: 'Промокод не найден' 
      });
    }

    const isUsed = promoCode.usedBy.length > 0;
    const isExpired = promoCode.expiresAt && promoCode.expiresAt < new Date();
    const isMaxUsesReached = promoCode.maxUses && promoCode.usedCount >= promoCode.maxUses;
    const isValid = promoCode.isActive && !isExpired && !isMaxUsesReached && !isUsed;

    res.json({
      code: promoCode.code,
      description: promoCode.description,
      coins: parseFloat(promoCode.coins.toString()),
      isValid,
      isUsed,
      isExpired,
      isMaxUsesReached,
      expiresAt: promoCode.expiresAt,
      maxUses: promoCode.maxUses,
      usedCount: promoCode.usedCount
    });
  } catch (error) {
    console.error('Ошибка получения информации о промокоде:', error);
    res.status(500).json({ error: 'Ошибка получения информации о промокоде' });
  }
});

export default router;







