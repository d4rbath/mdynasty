import { jest } from '@jest/globals';

// Создаем моки для Prisma методов
const mockCaseItemFindMany = jest.fn();
const mockCaseFindUnique = jest.fn();
const mockUserFindUnique = jest.fn();
const mockUserUpdate = jest.fn();
const mockTransactionCreate = jest.fn();
const mockInventoryItemFindUnique = jest.fn();
const mockInventoryItemCreate = jest.fn();
const mockInventoryItemUpdate = jest.fn();
const mockCaseOpeningCreate = jest.fn();
const mockTransaction = jest.fn();

// Мокаем Prisma Client
jest.unstable_mockModule('@prisma/client', () => {
  return {
    PrismaClient: jest.fn(() => ({
      caseItem: {
        findMany: mockCaseItemFindMany,
      },
      case: {
        findUnique: mockCaseFindUnique,
      },
      user: {
        findUnique: mockUserFindUnique,
        update: mockUserUpdate,
      },
      transaction: {
        create: mockTransactionCreate,
      },
      inventoryItem: {
        findUnique: mockInventoryItemFindUnique,
        create: mockInventoryItemCreate,
        update: mockInventoryItemUpdate,
      },
      caseOpening: {
        create: mockCaseOpeningCreate,
      },
      $transaction: mockTransaction,
    })),
  };
});

describe('CaseOpening Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('selectRandomCaseItem', () => {
    test('должен выбрать случайный предмет из кейса на основе dropChance', async () => {
      const mockCaseItems = [
        {
          id: '1',
          caseId: 'case1',
          itemId: 'item1',
          rarity: 'COMMON',
          dropChance: 50.0,
          item: { id: 'item1', name: 'Item 1', rarity: 'COMMON' },
        },
        {
          id: '2',
          caseId: 'case1',
          itemId: 'item2',
          rarity: 'RARE',
          dropChance: 30.0,
          item: { id: 'item2', name: 'Item 2', rarity: 'RARE' },
        },
        {
          id: '3',
          caseId: 'case1',
          itemId: 'item3',
          rarity: 'EPIC',
          dropChance: 20.0,
          item: { id: 'item3', name: 'Item 3', rarity: 'EPIC' },
        },
      ];

      mockCaseItemFindMany.mockResolvedValue(mockCaseItems);

      // Импортируем функции после моков
      const { selectRandomCaseItem } = await import('../utils/caseOpening.js');
      const result = await selectRandomCaseItem('case1');

      expect(mockCaseItemFindMany).toHaveBeenCalledWith({
        where: { caseId: 'case1' },
        include: { item: true },
      });
      expect(result).toBeDefined();
      expect(result.item).toBeDefined();
      expect(['item1', 'item2', 'item3']).toContain(result.item.id);
    });

    test('должен выбросить ошибку, если в кейсе нет предметов', async () => {
      mockCaseItemFindMany.mockResolvedValue([]);
      const { selectRandomCaseItem } = await import('../utils/caseOpening.js');
      await expect(selectRandomCaseItem('case1')).rejects.toThrow('В кейсе нет предметов');
    });

    test('должен вернуть первый предмет, если все шансы равны 0', async () => {
      const mockCaseItems = [
        {
          id: '1',
          caseId: 'case1',
          itemId: 'item1',
          rarity: 'COMMON',
          dropChance: 0.0,
          item: { id: 'item1', name: 'Item 1', rarity: 'COMMON' },
        },
      ];

      mockCaseItemFindMany.mockResolvedValue(mockCaseItems);
      const { selectRandomCaseItem } = await import('../utils/caseOpening.js');
      const result = await selectRandomCaseItem('case1');

      expect(result).toEqual(mockCaseItems[0]);
    });
  });

  describe('selectRandomItem', () => {
    test('должен вернуть предмет из CaseItem', async () => {
      const mockCaseItem = {
        id: '1',
        caseId: 'case1',
        itemId: 'item1',
        rarity: 'RARE',
        dropChance: 50.0,
        item: { id: 'item1', name: 'Item 1', rarity: 'COMMON' },
      };

      mockCaseItemFindMany.mockResolvedValue([mockCaseItem]);
      const { selectRandomItem } = await import('../utils/caseOpening.js');
      const result = await selectRandomItem('case1');

      expect(result).toEqual(mockCaseItem.item);
    });
  });

  describe('openCase', () => {
    const mockUserId = 'user1';
    const mockCaseId = 'case1';
    const mockCaseData = {
      id: 'case1',
      name: 'Test Case',
      price: 100.0,
      items: [
        {
          id: '1',
          caseId: 'case1',
          itemId: 'item1',
          rarity: 'COMMON',
          dropChance: 100.0,
          item: {
            id: 'item1',
            name: 'Test Item',
            rarity: 'COMMON',
            price: 50.0,
          },
        },
      ],
    };

    const mockUser = {
      id: 'user1',
      username: 'testuser',
      email: 'test@test.com',
      balance: 500.0,
    };

    test('должен успешно открыть кейс при достаточном балансе', async () => {
      mockCaseFindUnique.mockResolvedValue(mockCaseData);
      mockUserFindUnique.mockResolvedValue(mockUser);

      const mockTx = {
        caseItem: { findMany: mockCaseItemFindMany },
        user: { update: mockUserUpdate },
        inventoryItem: {
          findUnique: mockInventoryItemFindUnique,
          create: mockInventoryItemCreate,
        },
        transaction: { create: mockTransactionCreate },
        caseOpening: { create: mockCaseOpeningCreate },
      };

      mockTransaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      mockCaseItemFindMany.mockResolvedValue(mockCaseData.items);
      mockUserUpdate.mockResolvedValue({
        ...mockUser,
        balance: 400.0,
      });
      mockInventoryItemFindUnique.mockResolvedValue(null);
      mockInventoryItemCreate.mockResolvedValue({
        id: 'inv1',
        userId: mockUserId,
        itemId: 'item1',
        quantity: 1,
      });
      mockTransactionCreate.mockResolvedValue({});
      mockCaseOpeningCreate.mockResolvedValue({});

      const { openCase } = await import('../utils/caseOpening.js');
      const result = await openCase(mockUserId, mockCaseId);

      expect(result).toBeDefined();
      expect(result.item).toBeDefined();
      expect(result.newBalance).toBe(400.0);
      expect(mockCaseFindUnique).toHaveBeenCalledWith({
        where: { id: mockCaseId },
        include: {
          items: {
            include: {
              item: true,
            },
          },
        },
      });
    });

    test('должен выбросить ошибку, если кейс не найден', async () => {
      mockCaseFindUnique.mockResolvedValue(null);
      const { openCase } = await import('../utils/caseOpening.js');
      await expect(openCase(mockUserId, mockCaseId)).rejects.toThrow('Кейс не найден');
    });

    test('должен выбросить ошибку, если пользователь не найден', async () => {
      mockCaseFindUnique.mockResolvedValue(mockCaseData);
      mockUserFindUnique.mockResolvedValue(null);
      const { openCase } = await import('../utils/caseOpening.js');
      await expect(openCase(mockUserId, mockCaseId)).rejects.toThrow('Пользователь не найден');
    });

    test('должен выбросить ошибку при недостаточном балансе', async () => {
      const poorUser = {
        ...mockUser,
        balance: 50.0,
      };

      mockCaseFindUnique.mockResolvedValue(mockCaseData);
      mockUserFindUnique.mockResolvedValue(poorUser);
      const { openCase } = await import('../utils/caseOpening.js');
      await expect(openCase(mockUserId, mockCaseId)).rejects.toThrow('Недостаточно средств');
    });

    test('должен увеличить количество, если предмет уже есть в инвентаре', async () => {
      mockCaseFindUnique.mockResolvedValue(mockCaseData);
      mockUserFindUnique.mockResolvedValue(mockUser);

      const existingInventoryItem = {
        id: 'inv1',
        userId: mockUserId,
        itemId: 'item1',
        quantity: 2,
      };

      const mockTx = {
        caseItem: { findMany: mockCaseItemFindMany },
        user: { update: mockUserUpdate },
        inventoryItem: {
          findUnique: mockInventoryItemFindUnique,
          update: mockInventoryItemUpdate,
        },
        transaction: { create: mockTransactionCreate },
        caseOpening: { create: mockCaseOpeningCreate },
      };

      mockTransaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      mockCaseItemFindMany.mockResolvedValue(mockCaseData.items);
      mockUserUpdate.mockResolvedValue({
        ...mockUser,
        balance: 400.0,
      });
      mockInventoryItemFindUnique.mockResolvedValue(existingInventoryItem);
      mockInventoryItemUpdate.mockResolvedValue({
        ...existingInventoryItem,
        quantity: 3,
      });
      mockTransactionCreate.mockResolvedValue({});
      mockCaseOpeningCreate.mockResolvedValue({});

      const { openCase } = await import('../utils/caseOpening.js');
      const result = await openCase(mockUserId, mockCaseId);

      expect(result).toBeDefined();
      expect(mockInventoryItemUpdate).toHaveBeenCalled();
      expect(mockInventoryItemCreate).not.toHaveBeenCalled();
    });
  });
});

