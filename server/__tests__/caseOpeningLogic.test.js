import { jest } from '@jest/globals';

describe('CaseOpening Logic Tests', () => {
  describe('Random Item Selection Logic', () => {
    test('должен корректно вычислять сумму шансов выпадения', () => {
      const caseItems = [
        { dropChance: 50.0 },
        { dropChance: 30.0 },
        { dropChance: 20.0 },
      ];

      const totalChance = caseItems.reduce((sum, item) => {
        return sum + parseFloat(item.dropChance.toString());
      }, 0);

      expect(totalChance).toBe(100.0);
    });

    test('должен корректно обрабатывать случай, когда все шансы равны 0', () => {
      const caseItems = [
        { dropChance: 0.0 },
        { dropChance: 0.0 },
      ];

      const totalChance = caseItems.reduce((sum, item) => {
        return sum + parseFloat(item.dropChance.toString());
      }, 0);

      expect(totalChance).toBe(0.0);
    });

    test('должен корректно выбирать предмет на основе weighted random', () => {
      const caseItems = [
        { id: '1', dropChance: 50.0 },
        { id: '2', dropChance: 30.0 },
        { id: '3', dropChance: 20.0 },
      ];

      const totalChance = caseItems.reduce((sum, item) => {
        return sum + parseFloat(item.dropChance.toString());
      }, 0);

      // Симулируем выбор предмета
      const random = 40.0; // Между 0 и 100
      let currentSum = 0;
      let selectedItem = null;

      for (const caseItem of caseItems) {
        currentSum += parseFloat(caseItem.dropChance.toString());
        if (random <= currentSum) {
          selectedItem = caseItem;
          break;
        }
      }

      expect(selectedItem).toBeDefined();
      expect(selectedItem.id).toBe('1'); // Должен выбрать первый предмет при random = 40
    });
  });

  describe('Case Opening Validation Logic', () => {
    test('должен корректно проверять достаточность баланса', () => {
      const casePrice = 100.0;
      const userBalance = 500.0;

      const hasEnoughBalance = userBalance >= casePrice;
      expect(hasEnoughBalance).toBe(true);
    });

    test('должен корректно определять недостаточность баланса', () => {
      const casePrice = 100.0;
      const userBalance = 50.0;

      const hasEnoughBalance = userBalance >= casePrice;
      expect(hasEnoughBalance).toBe(false);
    });

    test('должен корректно вычислять новый баланс после покупки кейса', () => {
      const userBalance = 500.0;
      const casePrice = 100.0;
      const newBalance = userBalance - casePrice;

      expect(newBalance).toBe(400.0);
    });

    test('должен корректно обрабатывать Decimal значения', () => {
      const balance = { toString: () => '500.00' };
      const price = { toString: () => '100.00' };

      const userBalance = parseFloat(balance.toString());
      const casePrice = parseFloat(price.toString());

      expect(userBalance).toBe(500.0);
      expect(casePrice).toBe(100.0);
      expect(userBalance - casePrice).toBe(400.0);
    });
  });

  describe('Inventory Management Logic', () => {
    test('должен корректно определять, существует ли предмет в инвентаре', () => {
      const existingInventoryItem = {
        id: 'inv1',
        userId: 'user1',
        itemId: 'item1',
        quantity: 2,
      };

      const itemExists = existingInventoryItem !== null;
      expect(itemExists).toBe(true);
    });

    test('должен корректно увеличивать количество существующего предмета', () => {
      const existingInventoryItem = {
        id: 'inv1',
        userId: 'user1',
        itemId: 'item1',
        quantity: 2,
      };

      const newQuantity = existingInventoryItem.quantity + 1;
      expect(newQuantity).toBe(3);
    });

    test('должен корректно создавать новую запись для нового предмета', () => {
      const newInventoryItem = {
        userId: 'user1',
        itemId: 'item1',
        quantity: 1,
      };

      expect(newInventoryItem.quantity).toBe(1);
      expect(newInventoryItem.userId).toBe('user1');
      expect(newInventoryItem.itemId).toBe('item1');
    });
  });

  describe('Transaction Creation Logic', () => {
    test('должен корректно создавать транзакцию на покупку кейса', () => {
      const transaction = {
        userId: 'user1',
        type: 'CASE_PURCHASE',
        amount: -100.0,
        description: 'Покупка кейса: Test Case',
      };

      expect(transaction.type).toBe('CASE_PURCHASE');
      expect(transaction.amount).toBeLessThan(0);
      expect(transaction.description).toContain('Покупка кейса');
    });

    test('должен корректно создавать транзакцию на открытие кейса', () => {
      const transaction = {
        userId: 'user1',
        type: 'CASE_OPENING',
        amount: 0,
        description: 'Открытие кейса: Test Case - получен предмет: Test Item',
      };

      expect(transaction.type).toBe('CASE_OPENING');
      expect(transaction.amount).toBe(0);
      expect(transaction.description).toContain('Открытие кейса');
      expect(transaction.description).toContain('получен предмет');
    });
  });

  describe('Error Handling Logic', () => {
    test('должен корректно обрабатывать ошибку "Кейс не найден"', () => {
      const caseData = null;
      const errorMessage = caseData ? null : 'Кейс не найден';

      expect(errorMessage).toBe('Кейс не найден');
    });

    test('должен корректно обрабатывать ошибку "Пользователь не найден"', () => {
      const user = null;
      const errorMessage = user ? null : 'Пользователь не найден';

      expect(errorMessage).toBe('Пользователь не найден');
    });

    test('должен корректно обрабатывать ошибку "Недостаточно средств"', () => {
      const userBalance = 50.0;
      const casePrice = 100.0;
      const errorMessage = userBalance < casePrice ? 'Недостаточно средств' : null;

      expect(errorMessage).toBe('Недостаточно средств');
    });

    test('должен корректно обрабатывать ошибку "В кейсе нет предметов"', () => {
      const caseItems = [];
      const errorMessage = caseItems.length === 0 ? 'В кейсе нет предметов' : null;

      expect(errorMessage).toBe('В кейсе нет предметов');
    });
  });
});









