import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireVerifiedEmail } from '../middleware/auth.js';
import { validateDeposit } from '../middleware/validation.js';
import { uploadAvatar, handleUploadError } from '../middleware/upload.js';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/inventory', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const inventoryItems = await prisma.inventoryItem.findMany({
      where: { userId },
      include: {
        item: {
          select: {
            id: true,
            name: true,
            description: true,
            image: true,
            rarity: true,
            price: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const formattedInventory = inventoryItems.map((invItem) => ({
      id: invItem.id,
      item: {
        ...invItem.item,
        price: invItem.item.price ? parseFloat(invItem.item.price.toString()) : null,
      },
      quantity: invItem.quantity,
      obtainedAt: invItem.createdAt,
    }));

    res.json({
      inventory: formattedInventory,
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ error: 'Ошибка при получении инвентаря' });
  }
});

router.get('/balance', authenticateToken, requireVerifiedEmail, async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        balance: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json({
      balance: parseFloat(user.balance.toString()),
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ error: 'Ошибка при получении баланса' });
  }
});

router.post('/deposit', authenticateToken, requireVerifiedEmail, validateDeposit, async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount } = req.body;

    const updatedUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          balance: {
            increment: amount,
          },
        },
        select: {
          id: true,
          email: true,
          balance: true,
        },
      });

      await tx.transaction.create({
        data: {
          userId,
          type: 'DEPOSIT',
          amount: amount,
          description: `Пополнение баланса на ${amount}`,
        },
      });

      return user;
    });

    res.json({
      message: 'Баланс успешно пополнен',
      balance: parseFloat(updatedUser.balance.toString()),
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ error: 'Ошибка при пополнении баланса' });
  }
});

router.get('/transactions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 50, offset = 0 } = req.query;

    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
      take: parseInt(limit),
      skip: parseInt(offset),
    });

    const formattedTransactions = transactions.map((transaction) => ({
      id: transaction.id,
      type: transaction.type,
      amount: parseFloat(transaction.amount.toString()),
      description: transaction.description,
      createdAt: transaction.createdAt,
    }));

    res.json({
      transactions: formattedTransactions,
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Ошибка при получении транзакций' });
  }
});

router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        balance: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json({
      user: {
        ...user,
        balance: parseFloat(user.balance.toString()),
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Ошибка при получении профиля' });
  }
});

router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { username } = req.body;

    if (!username || username.trim().length === 0) {
      return res.status(400).json({ error: 'Никнейм обязателен' });
    }

    if (username.length < 3) {
      return res.status(400).json({ error: 'Никнейм должен содержать минимум 3 символа' });
    }

    if (username.length > 20) {
      return res.status(400).json({ error: 'Никнейм не должен превышать 20 символов' });
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return res.status(400).json({ error: 'Никнейм может содержать только буквы, цифры и подчеркивание' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { username: username.trim() },
    });

    if (existingUser && existingUser.id !== userId) {
      return res.status(400).json({ error: 'Этот никнейм уже занят' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        username: username.trim(),
      },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        balance: true,
        createdAt: true,
      },
    });

    res.json({
      message: 'Профиль успешно обновлен',
      user: {
        ...updatedUser,
        balance: parseFloat(updatedUser.balance.toString()),
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Этот никнейм уже занят' });
    }
    res.status(500).json({ error: 'Ошибка при обновлении профиля' });
  }
});

router.post('/inventory/:inventoryItemId/sell', authenticateToken, requireVerifiedEmail, async (req, res) => {
  try {
    const { inventoryItemId } = req.params;
    const userId = req.user.id;

    const inventoryItem = await prisma.inventoryItem.findUnique({
      where: { id: inventoryItemId },
      include: { 
        item: true, 
        user: true 
      },
    });

    if (!inventoryItem) {
      return res.status(404).json({ error: 'Предмет не найден в инвентаре' });
    }

    if (inventoryItem.userId !== userId) {
      return res.status(403).json({ error: 'Этот предмет вам не принадлежит' });
    }

    const itemPrice = inventoryItem.item.price ? parseFloat(inventoryItem.item.price.toString()) : 0;

    if (itemPrice <= 0) {
      return res.status(400).json({ error: 'Этот предмет нельзя продать (цена не установлена)' });
    }

    const result = await prisma.$transaction(async (tx) => {
      if (inventoryItem.quantity > 1) {
        await tx.inventoryItem.update({
          where: { id: inventoryItemId },
          data: {
            quantity: {
              decrement: 1,
            },
          },
        });
      } else {
        await tx.inventoryItem.delete({
          where: { id: inventoryItemId },
        });
      }

      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          balance: {
            increment: itemPrice,
          },
        },
      });

      await tx.transaction.create({
        data: {
          userId,
          type: 'ITEM_SALE',
          amount: itemPrice,
          description: `Продажа предмета: ${inventoryItem.item.name}`,
        },
      });

      return { 
        newBalance: parseFloat(updatedUser.balance.toString()), 
        item: inventoryItem.item 
      };
    });

    res.json({
      success: true,
      newBalance: result.newBalance,
      soldItem: {
        ...result.item,
        price: itemPrice,
      },
    });
  } catch (error) {
    console.error('Ошибка продажи предмета:', error);
    res.status(500).json({ error: 'Ошибка при продаже предмета' });
  }
});

router.get('/inventory/:inventoryItemId', authenticateToken, async (req, res) => {
  try {
    const { inventoryItemId } = req.params;
    const userId = req.user.id;

    const inventoryItem = await prisma.inventoryItem.findUnique({
      where: { id: inventoryItemId },
      include: {
        item: true,
      },
    });

    if (!inventoryItem) {
      return res.status(404).json({ error: 'Предмет не найден в инвентаре' });
    }

    if (inventoryItem.userId !== userId) {
      return res.status(403).json({ error: 'Этот предмет вам не принадлежит' });
    }

    res.json({
      id: inventoryItem.id,
      item: {
        ...inventoryItem.item,
        price: inventoryItem.item.price ? parseFloat(inventoryItem.item.price.toString()) : null,
      },
      quantity: inventoryItem.quantity,
      obtainedAt: inventoryItem.createdAt,
    });
  } catch (error) {
    console.error('Ошибка получения предмета:', error);
    res.status(500).json({ error: 'Ошибка при получении информации о предмете' });
  }
});

router.post('/avatar', authenticateToken, uploadAvatar, handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не был загружен' });
    }

    const userId = req.user.id;
    const avatarPath = `/uploads/avatars/${req.file.filename}`;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { avatar: true },
    });

    if (user?.avatar) {
      const fs = await import('fs');
      const path = await import('path');
      const { fileURLToPath } = await import('url');
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const oldAvatarPath = path.join(__dirname, '..', user.avatar);
      
      try {
        if (fs.existsSync(oldAvatarPath)) {
          fs.unlinkSync(oldAvatarPath);
        }
      } catch (err) {
        console.error('Error deleting old avatar:', err);
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        avatar: avatarPath,
      },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        balance: true,
        createdAt: true,
      },
    });

    res.json({
      message: 'Аватарка успешно загружена',
      user: {
        ...updatedUser,
        balance: parseFloat(updatedUser.balance.toString()),
      },
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({ error: 'Ошибка при загрузке аватарки' });
  }
});

// Константы для расчета бонуса
const BONUS_AMOUNTS = {
  1: 100,
  2: 150,
  3: 200,
  4: 250,
  5: 300,
  6: 400,
  7: 500,
};

const HOURS_24 = 24 * 60 * 60 * 1000; // 24 часа в миллисекундах
const HOURS_48 = 48 * 60 * 60 * 1000; // 48 часов в миллисекундах

// Получить информацию о ежедневном бонусе
router.get('/daily-bonus/info', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        lastDailyBonus: true,
        dailyStreak: true,
        totalDailyBonus: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const now = new Date();
    const lastBonus = user.lastDailyBonus;
    let canClaim = false;
    let nextReset = null;

    if (!lastBonus) {
      // Первый раз - можно получить
      canClaim = true;
    } else {
      const timeDiff = now.getTime() - new Date(lastBonus).getTime();
      
      if (timeDiff >= HOURS_24) {
        canClaim = true;
      } else {
        // Вычисляем время следующего сброса (через 24 часа после последнего получения)
        const nextAvailable = new Date(lastBonus);
        nextAvailable.setTime(nextAvailable.getTime() + HOURS_24);
        nextReset = nextAvailable.toISOString();
      }
    }

    // Вычисляем следующий бонус
    let nextStreak = 1;
    if (lastBonus) {
      const timeDiff = now.getTime() - new Date(lastBonus).getTime();
      if (timeDiff >= HOURS_48) {
        nextStreak = 1; // Серия сбросится
      } else if (timeDiff >= HOURS_24) {
        nextStreak = user.dailyStreak + 1; // Серия увеличится
        if (nextStreak > 7) {
          nextStreak = 1; // После 7-го дня сбрасываем
        }
      } else {
        // Еще нельзя получить, серия не изменится
        nextStreak = user.dailyStreak;
      }
    }

    const nextReward = BONUS_AMOUNTS[Math.min(nextStreak, 7)] || 100;

    res.json({
      canClaim,
      lastClaimed: lastBonus ? lastBonus.toISOString() : null,
      currentStreak: user.dailyStreak,
      nextReset: nextReset || (canClaim ? null : new Date(now.getTime() + HOURS_24).toISOString()),
      nextReward,
    });
  } catch (error) {
    console.error('Get daily bonus info error:', error);
    res.status(500).json({ error: 'Ошибка при получении информации о бонусе' });
  }
});

// Получить ежедневный бонус
router.post('/daily-bonus/claim', authenticateToken, requireVerifiedEmail, async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();

    const result = await prisma.$transaction(async (tx) => {
      // Блокируем запись пользователя для предотвращения двойного получения
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          balance: true,
          lastDailyBonus: true,
          dailyStreak: true,
          totalDailyBonus: true,
        },
      });

      if (!user) {
        throw new Error('Пользователь не найден');
      }

      // Проверяем, можно ли получить бонус
      let canClaim = false;
      let newStreak = 1;

      if (!user.lastDailyBonus) {
        // Первый раз
        canClaim = true;
        newStreak = 1;
      } else {
        const timeDiff = now.getTime() - new Date(user.lastDailyBonus).getTime();

        if (timeDiff < HOURS_24) {
          throw new Error('Бонус можно получить только раз в 24 часа');
        }

        canClaim = true;

        if (timeDiff >= HOURS_48) {
          // Пропущен день - сбрасываем серию
          newStreak = 1;
        } else {
          // В пределах 24-48 часов - увеличиваем серию
          newStreak = user.dailyStreak + 1;
          if (newStreak > 7) {
            newStreak = 1; // После 7-го дня сбрасываем серию
          }
        }
      }

      if (!canClaim) {
        throw new Error('Бонус недоступен');
      }

      // Вычисляем размер бонуса
      const bonusAmount = BONUS_AMOUNTS[newStreak] || 100;

      // Обновляем пользователя
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          lastDailyBonus: now,
          dailyStreak: newStreak,
          totalDailyBonus: {
            increment: 1,
          },
          balance: {
            increment: bonusAmount,
          },
        },
        select: {
          balance: true,
          dailyStreak: true,
        },
      });

      // Создаем транзакцию
      await tx.transaction.create({
        data: {
          userId,
          type: 'DAILY_BONUS',
          amount: bonusAmount,
          description: `Ежедневный бонус (день ${newStreak})`,
        },
      });

      // Если это 7-й день, добавляем случайный common предмет
      let bonusItem = null;
      if (newStreak === 7) {
        const commonItems = await tx.item.findMany({
          where: {
            rarity: 'COMMON',
          },
        });

        if (commonItems.length > 0) {
          const randomItem = commonItems[Math.floor(Math.random() * commonItems.length)];
          
          // Добавляем предмет в инвентарь
          const existingInventoryItem = await tx.inventoryItem.findUnique({
            where: {
              userId_itemId: {
                userId,
                itemId: randomItem.id,
              },
            },
          });

          if (existingInventoryItem) {
            await tx.inventoryItem.update({
              where: { id: existingInventoryItem.id },
              data: {
                quantity: {
                  increment: 1,
                },
              },
            });
          } else {
            await tx.inventoryItem.create({
              data: {
                userId,
                itemId: randomItem.id,
                quantity: 1,
              },
            });
          }

          bonusItem = {
            id: randomItem.id,
            name: randomItem.name,
            image: randomItem.image,
            rarity: randomItem.rarity,
          };
        }
      }

      // Вычисляем время следующего доступного бонуса
      const nextAvailable = new Date(now);
      nextAvailable.setTime(nextAvailable.getTime() + HOURS_24);

      return {
        coinsAdded: bonusAmount,
        newBalance: parseFloat(updatedUser.balance.toString()),
        newStreak: updatedUser.dailyStreak,
        nextAvailable: nextAvailable.toISOString(),
        bonusItem,
      };
    });

    res.json({
      success: true,
      message: `Бонус получен! Начислено ${result.coinsAdded} коинов${result.bonusItem ? ` и предмет: ${result.bonusItem.name}` : ''}`,
      coinsAdded: result.coinsAdded,
      newBalance: result.newBalance,
      newStreak: result.newStreak,
      nextAvailable: result.nextAvailable,
      bonusItem: result.bonusItem,
    });
  } catch (error) {
    console.error('Claim daily bonus error:', error);
    
    if (error.message.includes('24 часа') || error.message.includes('недоступен')) {
      return res.status(400).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Ошибка при получении бонуса' });
  }
});

export default router;


