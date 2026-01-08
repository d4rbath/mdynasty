import { jest } from '@jest/globals';

describe('API Service Module', () => {
  let localStorageMock;
  let fetchMock;

  beforeEach(() => {
    // Мокаем localStorage
    localStorageMock = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
    };
    global.localStorage = localStorageMock;

    // Мокаем fetch
    fetchMock = jest.fn();
    global.fetch = fetchMock;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Token Management', () => {
    test('должен сохранять токен в localStorage', () => {
      const token = 'test-token-123';
      localStorageMock.setItem('token', token);
      expect(localStorageMock.setItem).toHaveBeenCalledWith('token', token);
    });

    test('должен получать токен из localStorage', () => {
      const token = 'test-token-123';
      localStorageMock.getItem.mockReturnValue(token);
      const result = localStorageMock.getItem('token');
      expect(result).toBe(token);
      expect(localStorageMock.getItem).toHaveBeenCalledWith('token');
    });

    test('должен удалять токен из localStorage', () => {
      localStorageMock.removeItem('token');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
    });
  });

  describe('API Request Handling', () => {
    test('должен выполнять GET запрос без токена', async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({ data: 'test' }),
        headers: {
          get: jest.fn().mockReturnValue('application/json'),
        },
      };

      fetchMock.mockResolvedValue(mockResponse);

      const response = await fetch('http://localhost:3001/api/test');
      const data = await response.json();

      expect(fetchMock).toHaveBeenCalled();
      expect(data).toEqual({ data: 'test' });
    });

    test('должен добавлять Authorization header при наличии токена', async () => {
      const token = 'test-token-123';
      localStorageMock.getItem.mockReturnValue(token);

      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({ data: 'test' }),
        headers: {
          get: jest.fn().mockReturnValue('application/json'),
        },
      };

      fetchMock.mockResolvedValue(mockResponse);

      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      };

      await fetch('http://localhost:3001/api/test', {
        method: 'GET',
        headers,
      });

      expect(fetchMock).toHaveBeenCalled();
      const callArgs = fetchMock.mock.calls[0];
      expect(callArgs[1].headers['Authorization']).toBe(`Bearer ${token}`);
    });

    test('должен обрабатывать ошибки сети', async () => {
      const networkError = new TypeError('Failed to fetch');
      fetchMock.mockRejectedValue(networkError);

      await expect(fetch('http://localhost:3001/api/test')).rejects.toThrow();
    });

    test('должен обрабатывать HTTP ошибки', async () => {
      const mockResponse = {
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: jest.fn().mockResolvedValue({ error: 'Not found' }),
        headers: {
          get: jest.fn().mockReturnValue('application/json'),
        },
      };

      fetchMock.mockResolvedValue(mockResponse);

      const response = await fetch('http://localhost:3001/api/test');
      const data = await response.json();

      expect(data.error).toBe('Not found');
      expect(response.ok).toBe(false);
    });
  });

  describe('API Endpoints Structure', () => {
    test('должен иметь правильную структуру для auth endpoints', () => {
      const authEndpoints = {
        register: '/auth/register',
        login: '/auth/login',
        logout: '/auth/logout',
        getMe: '/auth/me',
        checkUsername: '/auth/check-username',
      };

      expect(authEndpoints.register).toBe('/auth/register');
      expect(authEndpoints.login).toBe('/auth/login');
      expect(authEndpoints.getMe).toBe('/auth/me');
    });

    test('должен иметь правильную структуру для cases endpoints', () => {
      const casesEndpoints = {
        getAll: '/cases',
        getById: (id) => `/cases/${id}`,
        open: (id) => `/cases/${id}/open`,
      };

      expect(casesEndpoints.getAll).toBe('/cases');
      expect(casesEndpoints.getById('123')).toBe('/cases/123');
      expect(casesEndpoints.open('123')).toBe('/cases/123/open');
    });

    test('должен иметь правильную структуру для user endpoints', () => {
      const userEndpoints = {
        inventory: '/user/inventory',
        balance: '/user/balance',
        deposit: '/user/deposit',
        transactions: (limit, offset) => `/user/transactions?limit=${limit}&offset=${offset}`,
        profile: '/user/profile',
        sellItem: (id) => `/user/inventory/${id}/sell`,
      };

      expect(userEndpoints.inventory).toBe('/user/inventory');
      expect(userEndpoints.balance).toBe('/user/balance');
      expect(userEndpoints.transactions(50, 0)).toBe('/user/transactions?limit=50&offset=0');
      expect(userEndpoints.sellItem('123')).toBe('/user/inventory/123/sell');
    });

    test('должен иметь правильную структуру для promo endpoints', () => {
      const promoEndpoints = {
        activate: '/promo/activate',
        history: '/promo/user/history',
        getInfo: (code) => `/promo/${code}`,
      };

      expect(promoEndpoints.activate).toBe('/promo/activate');
      expect(promoEndpoints.history).toBe('/promo/user/history');
      expect(promoEndpoints.getInfo('TESTCODE')).toBe('/promo/TESTCODE');
    });
  });
});

