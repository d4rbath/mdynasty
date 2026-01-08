const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

console.log('[API] Base URL:', API_BASE_URL);

const getToken = () => {
  return localStorage.getItem('token');
};

const setToken = (token) => {
  localStorage.setItem('token', token);
};

const removeToken = () => {
  localStorage.removeItem('token');
};

const fetchAPI = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;
  console.log(`[API] ${options.method || 'GET'} ${url}`);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const contentType = response.headers.get('content-type');
    let data;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      throw new Error(`Ошибка сервера: ${response.status} ${response.statusText}. ${text}`);
    }

    if (!response.ok) {
      const errorMessage = data.error || `Ошибка ${response.status}: ${response.statusText}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      console.error('[API] Network Error:', error);
      throw new Error(`Не удалось подключиться к серверу. Убедитесь, что сервер запущен на ${API_BASE_URL}`);
    }
    
    if (error.message) {
      console.error('[API] Error:', error.message);
      throw error;
    }
    
    console.error('[API] Unknown Error:', error);
    throw new Error(error.message || 'Произошла неизвестная ошибка');
  }
};

export const authAPI = {
  register: async (username, email, password) => {
    const response = await fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
    // Не сохраняем токен при регистрации, так как требуется верификация
    return response;
  },

  verifyEmail: async (userId, code) => {
    const response = await fetchAPI('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ userId, code }),
    });
    if (response.token) {
      setToken(response.token);
    }
    return response;
  },

  resendVerificationCode: async (userId, email) => {
    return await fetchAPI('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ userId, email }),
    });
  },

  getVerificationStatus: async (userId) => {
    return await fetchAPI(`/auth/verification-status/${userId}`);
  },

  login: async (email, password) => {
    const response = await fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (response.token) {
      setToken(response.token);
    }
    return response;
  },

  logout: () => {
    removeToken();
  },

  getMe: async () => {
    return await fetchAPI('/auth/me');
  },

  checkUsername: async (username) => {
    return await fetchAPI('/auth/check-username', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  },
};

export const casesAPI = {
  getAll: async () => {
    return await fetchAPI('/cases');
  },

  getById: async (id) => {
    return await fetchAPI(`/cases/${id}`);
  },

  open: async (caseId) => {
    return await fetchAPI(`/cases/${caseId}/open`, {
      method: 'POST',
    });
  },
};

export const userAPI = {
  getInventory: async () => {
    return await fetchAPI('/user/inventory');
  },

  getBalance: async () => {
    return await fetchAPI('/user/balance');
  },

  deposit: async (amount) => {
    return await fetchAPI('/user/deposit', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  },

  getTransactions: async (limit = 50, offset = 0) => {
    return await fetchAPI(`/user/transactions?limit=${limit}&offset=${offset}`);
  },

  getProfile: async () => {
    return await fetchAPI('/user/profile');
  },

  updateProfile: async (username) => {
    return await fetchAPI('/user/profile', {
      method: 'PUT',
      body: JSON.stringify({ username }),
    });
  },

  sellItem: async (inventoryItemId) => {
    return await fetchAPI(`/user/inventory/${inventoryItemId}/sell`, {
      method: 'POST',
    });
  },

  getInventoryItem: async (inventoryItemId) => {
    return await fetchAPI(`/user/inventory/${inventoryItemId}`);
  },

  uploadAvatar: async (file) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('avatar', file);

    const url = `${API_BASE_URL}/user/avatar`;
    console.log(`[API] POST ${url}`);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Ошибка сервера: ${response.status} ${response.statusText}. ${text}`);
      }

      if (!response.ok) {
        throw new Error(data.error || `Ошибка ${response.status}: ${response.statusText}`);
      }

      return data;
    } catch (error) {
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        console.error('[API] Network Error:', error);
        throw new Error(`Не удалось подключиться к серверу. Убедитесь, что сервер запущен на ${API_BASE_URL}`);
      }
      
      if (error.message) {
        console.error('[API] Error:', error.message);
        throw error;
      }
      
      console.error('[API] Unknown Error:', error);
      throw new Error(error.message || 'Произошла неизвестная ошибка');
    }
  },

  getDailyBonusInfo: async () => {
    return await fetchAPI('/user/daily-bonus/info');
  },

  claimDailyBonus: async () => {
    return await fetchAPI('/user/daily-bonus/claim', {
      method: 'POST',
    });
  },
};

export const promoAPI = {
  activatePromoCode: async (code) => {
    const response = await fetchAPI('/promo/activate', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
    return response;
  },

  getPromoHistory: async () => {
    return await fetchAPI('/promo/user/history');
  },

  getPromoInfo: async (code) => {
    return await fetchAPI(`/promo/${code}`);
  },
};