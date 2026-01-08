import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import process from 'process';
import { PrismaClient } from '@prisma/client';
import { validateRegister, validateLogin } from '../middleware/validation.js';
import { authenticateToken } from '../middleware/auth.js';
import passport from '../middleware/passport.js';
import { sendVerificationCode, verifyCode, canResendCode } from '../utils/verification.js';
import { isValidEmail } from '../utils/email.js';

const router = express.Router();
const prisma = new PrismaClient();

const USERNAME_REGEX = /^[a-zA-Z0-9_А-Яа-яЁё]+$/;

router.post('/register', validateRegister, async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const normalizedUsername = username.trim();

    // Валидация email
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Неверный формат email' });
    }

    const existingUsername = await prisma.user.findUnique({
      where: { username: normalizedUsername },
    });

    if (existingUsername) {
      return res
        .status(400)
        .json({ error: 'Пользователь с таким никнеймом уже существует' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      include: { verificationCodes: true },
    });

    if (existingUser) {
      if (existingUser.isEmailVerified) {
        return res.status(400).json({ error: 'Email уже зарегистрирован' });
      } else {
        // Пользователь есть, но email не подтвержден - отправляем новый код
        try {
          await sendVerificationCode(existingUser.id, existingUser.email, 'registration');
          return res.json({
            success: true,
            message: 'Код подтверждения отправлен на email',
            userId: existingUser.id,
            email: existingUser.email,
            requiresVerification: true,
          });
        } catch (error) {
          return res.status(400).json({ error: error.message });
        }
      }
    }

    // Хеширование пароля
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Создание пользователя
    const user = await prisma.user.create({
      data: {
        username: normalizedUsername,
        email,
        passwordHash,
        balance: 1000,
        isEmailVerified: false,
        verificationAttempts: 0,
      },
      select: {
        id: true,
        username: true,
        email: true,
        balance: true,
        isEmailVerified: true,
        createdAt: true,
      },
    });

    // Генерация и отправка кода
    console.log('\n🔍 [REGISTER] Starting verification code generation');
    console.log('  User ID:', user.id);
    console.log('  Email:', user.email);
    
    try {
      const result = await sendVerificationCode(user.id, user.email, 'registration');
      console.log(`✅ [REGISTER] Verification code generated and sent to ${user.email}`);
      console.log('  Code ID:', result.id);
      console.log('  Code expires at:', result.expiresAt);
    } catch (error) {
      console.error('\n❌ [REGISTER] Error sending verification code:');
      console.error('  Error:', error);
      console.error('  Message:', error.message);
      console.error('  Stack:', error.stack);
      return res.status(500).json({ 
        error: 'Ошибка отправки кода подтверждения',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.status(201).json({
      success: true,
      message: 'Код подтверждения отправлен на email',
      userId: user.id,
      email: user.email,
      requiresVerification: true,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Ошибка при регистрации' });
  }
});

// Вход
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    // Проверяем, подтвержден ли email
    if (!user.isEmailVerified) {
      return res.status(403).json({
        error: 'Email не подтвержден',
        requiresVerification: true,
        userId: user.id,
        email: user.email,
      });
    }

    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        isVerified: user.isEmailVerified,
        username: user.username,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Вход выполнен успешно',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        balance: user.balance,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Ошибка при входе' });
  }
});

router.post('/check-username', async (req, res) => {
  try {
    const { username } = req.body;
    const normalizedUsername =
      typeof username === 'string' ? username.trim() : '';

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

    const existingUser = await prisma.user.findUnique({
      where: { username: normalizedUsername },
    });

    res.json({ available: !existingUser });
  } catch (error) {
    console.error('Check username error:', error);
    res.status(500).json({ error: 'Ошибка проверки никнейма' });
  }
});

router.get('/me', authenticateToken, async (req, res) => {
  try {
    res.json({
      user: req.user,
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Ошибка при получении данных пользователя' });
  }
});

// ==================== GOOGLE OAUTH ====================

router.get('/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false
  })
);
router.get('/google/callback',
  passport.authenticate('google', {
    failureRedirect: `${process.env.CLIENT_URL || 'http://localhost:5173'}/auth/callback?error=auth_failed`,
    session: false
  }),
  (req, res) => {
    try {
      const { user, token } = req.user;
      
      const frontendUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      res.redirect(`${frontendUrl}/auth/callback?token=${token}&userId=${user.id}`);
    } catch (error) {
      console.error('Google callback error:', error);
      const frontendUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      res.redirect(`${frontendUrl}/auth/callback?error=callback_failed`);
    }
  }
);

router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        username: true,
        avatar: true,
        balance: true,
        isGoogleUser: true,
        isEmailVerified: true,
        createdAt: true
      }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Ошибка получения профиля' });
  }
});

// Подтверждение email
router.post('/verify-email', async (req, res) => {
  try {
    const { userId, code } = req.body;

    if (!userId || !code) {
      return res.status(400).json({ error: 'Неверные данные' });
    }

    if (code.length !== 6 || !/^\d+$/.test(code)) {
      return res.status(400).json({ error: 'Код должен состоять из 6 цифр' });
    }

    const user = await verifyCode(userId, code, 'registration');

    // Генерация JWT токена
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        isVerified: true,
        username: user.username,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      message: 'Email успешно подтвержден!',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        isEmailVerified: true,
        balance: user.balance,
      },
    });
  } catch (error) {
    console.error('Ошибка верификации:', error);
    res.status(400).json({ error: error.message || 'Ошибка подтверждения email' });
  }
});

// Повторная отправка кода
router.post('/resend-verification', async (req, res) => {
  try {
    const { userId, email } = req.body;

    if (!userId || !email) {
      return res.status(400).json({ error: 'Неверные данные' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    if (user.email !== email) {
      return res.status(400).json({ error: 'Неверный email' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ error: 'Email уже подтвержден' });
    }

    // Проверяем кулдаун
    const resendCheck = await canResendCode(userId);
    if (!resendCheck.canResend) {
      return res.status(429).json({
        success: false,
        message: `Подождите ${resendCheck.cooldown} секунд`,
        cooldown: resendCheck.cooldown,
      });
    }

    // Отправляем новый код
    await sendVerificationCode(user.id, user.email, 'registration');

    res.json({
      success: true,
      message: 'Новый код подтверждения отправлен',
      email: user.email,
    });
  } catch (error) {
    console.error('Ошибка повторной отправки:', error);

    if (error.message.includes('Подождите')) {
      return res.status(429).json({
        error: error.message,
      });
    }

    res.status(500).json({ error: 'Ошибка отправки кода' });
  }
});

// Проверка статуса верификации
router.get('/verification-status/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        isEmailVerified: true,
        lastCodeSentAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json({
      isVerified: user.isEmailVerified,
      email: user.email,
      lastCodeSentAt: user.lastCodeSentAt,
    });
  } catch (error) {
    console.error('Ошибка проверки статуса:', error);
    res.status(500).json({ error: 'Ошибка проверки статуса' });
  }
});

export default router;


