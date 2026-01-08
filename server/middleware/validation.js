const USERNAME_REGEX = /^[a-zA-Z0-9_А-Яа-яЁё]+$/;

export const validateRegister = (req, res, next) => {
  const { username, email, password } = req.body;

  const normalizedUsername = typeof username === 'string' ? username.trim() : '';

  if (!normalizedUsername) {
    return res.status(400).json({ error: 'Никнейм обязателен' });
  }

  if (normalizedUsername.length < 3 || normalizedUsername.length > 20) {
    return res
      .status(400)
      .json({ error: 'Никнейм должен содержать от 3 до 20 символов' });
  }

  if (!USERNAME_REGEX.test(normalizedUsername)) {
    return res.status(400).json({
      error: 'Никнейм может содержать буквы, цифры и символ "_"',
    });
  }

  req.body.username = normalizedUsername;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email и пароль обязательны' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Неверный формат email' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Пароль должен быть не менее 8 символов' });
  }

  if (!/\d/.test(password)) {
    return res.status(400).json({ error: 'Пароль должен содержать минимум 1 цифру' });
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email и пароль обязательны' });
  }

  next();
};

export const validateDeposit = (req, res, next) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Сумма должна быть положительным числом' });
  }

  if (amount > 10000) {
    return res.status(400).json({ error: 'Максимальная сумма пополнения: 10000' });
  }

  next();
};


