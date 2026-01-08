import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Выбирает случайный предмет из кейса на основе dropChance
 * Возвращает CaseItem с информацией о редкости в этом кейсе
 */
export async function selectRandomCaseItem(caseId) {
  const caseItems = await prisma.caseItem.findMany({
    where: { caseId },
    include: {
      item: true,
    },
  });

  if (caseItems.length === 0) {
    throw new Error('В кейсе нет предметов');
  }

  // Вычисляем сумму всех шансов
  const totalChance = caseItems.reduce((sum, ci) => {
    return sum + parseFloat(ci.dropChance.toString());
  }, 0);

  if (totalChance === 0) {
    // Если все шансы равны 0, возвращаем первый предмет
    return caseItems[0];
  }

  // Генерируем случайное число от 0 до totalChance
  const random = Math.random() * totalChance;

  // Выбираем предмет на основе шансов (weighted random)
  let currentSum = 0;
  for (const caseItem of caseItems) {
    currentSum += parseFloat(caseItem.dropChance.toString());
    if (random <= currentSum) {
      return caseItem;
    }
  }

  // Если по какой-то причине ничего не выбрано, возвращаем последний предмет
  return caseItems[caseItems.length - 1];
}

/**
 * Выбирает случайный предмет из кейса на основе dropChance (старая функция для совместимости)
 */
export async function selectRandomItem(caseId) {
  const caseItem = await selectRandomCaseItem(caseId);
  return caseItem.item;
}

/**
 * Открывает кейс для пользователя
 */
export async function openCase(userId, caseId) {
  // Проверяем, существует ли кейс
  const caseData = await prisma.case.findUnique({
    where: { id: caseId },
    include: {
      items: {
        include: {
          item: true,
        },
      },
    },
  });

  if (!caseData) {
    throw new Error('Кейс не найден');
  }

  // Проверяем баланс пользователя
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error('Пользователь не найден');
  }

  const casePrice = parseFloat(caseData.price.toString());
  const userBalance = parseFloat(user.balance.toString());

  if (userBalance < casePrice) {
    throw new Error('Недостаточно средств');
  }

  // Начинаем транзакцию
  return await prisma.$transaction(async (tx) => {
    // Выбираем случайный предмет
    const selectedCaseItem = await selectRandomCaseItem(caseId);
    const selectedItem = selectedCaseItem.item;

    // Списываем средства
    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        balance: {
          decrement: casePrice,
        },
      },
    });

    // Добавляем предмет в инвентарь
    const existingInventoryItem = await tx.inventoryItem.findUnique({
      where: {
        userId_itemId: {
          userId,
          itemId: selectedItem.id,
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
          itemId: selectedItem.id,
          quantity: 1,
        },
      });
    }

    // Записываем открытие кейса
    await tx.caseOpening.create({
      data: {
        userId,
        caseId,
        itemId: selectedItem.id,
      },
    });

    // Записываем объединенную транзакцию на открытие кейса
    await tx.transaction.create({
      data: {
        userId,
        type: 'CASE_OPENING',
        amount: -casePrice,
        description: `Открытие: ${caseData.name}`,
      },
    });

    return {
      item: {
        ...selectedItem,
        rarity: selectedCaseItem.rarity, // Редкость в этом кейсе
      },
      newBalance: parseFloat(updatedUser.balance.toString()),
    };
  });
}

