import { PrismaClient } from '@prisma/client';
import { sendEmailVerificationCode } from './email.js';

const prisma = new PrismaClient();

const CODE_LENGTH = 6;
const CODE_EXPIRY_MINUTES = 15;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_VERIFICATION_ATTEMPTS = 5;
const MAX_CODE_ATTEMPTS = 3;

/**
 * Генерирует 6-значный код верификации
 */
export const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Отправляет код верификации пользователю
 */
export const sendVerificationCode = async (userId, email, type = 'registration') => {
  // Проверка, не отправляли ли недавно код
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      verificationCodes: {
        where: {
          type,
          createdAt: {
            gte: new Date(Date.now() - RESEND_COOLDOWN_SECONDS * 1000),
          },
        },
      },
    },
  });

  if (!user) {
    throw new Error('Пользователь не найден');
  }

  if (user.verificationCodes.length > 0) {
    const lastCode = user.verificationCodes[0];
    const timeSinceLastCode = Date.now() - new Date(lastCode.createdAt).getTime();
    const cooldownRemaining = RESEND_COOLDOWN_SECONDS * 1000 - timeSinceLastCode;

    if (cooldownRemaining > 0) {
      throw new Error(`Подождите ${Math.ceil(cooldownRemaining / 1000)} секунд перед повторной отправкой`);
    }
  }

  // Удаляем ВСЕ старые коды этого типа для пользователя
  // Это необходимо из-за уникального ограничения @@unique([userId, type])
  await prisma.verificationCode.deleteMany({
    where: {
      userId,
      type,
    },
  });

  // Генерация 6-значного кода
  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000);

  // Сохранение кода
  const verificationCode = await prisma.verificationCode.create({
    data: {
      code,
      email,
      userId,
      type,
      expiresAt,
    },
  });

  // Отправка email
  console.log('\n🔍 [VERIFICATION] About to send verification code');
  console.log('  User ID:', userId);
  console.log('  Email:', email);
  console.log('  Code:', code);
  console.log('  Type:', type);
  
  try {
    await sendEmailVerificationCode(email, code);
    console.log('✅ [VERIFICATION] Verification code sent successfully\n');
  } catch (error) {
    console.error('❌ [VERIFICATION] Error in sendEmailVerificationCode:', error);
    console.error('  Error message:', error.message);
    console.error('  Error stack:', error.stack);
    throw error;
  }

  // Обновление времени последней отправки
  await prisma.user.update({
    where: { id: userId },
    data: { lastCodeSentAt: new Date() },
  });

  return verificationCode;
};

/**
 * Проверяет код верификации
 */
export const verifyCode = async (userId, code, type = 'registration') => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      verificationCodes: {
        where: {
          type,
          used: false,
          expiresAt: { gt: new Date() },
        },
      },
    },
  });

  if (!user) {
    throw new Error('Пользователь не найден');
  }

  if (user.isEmailVerified && type === 'registration') {
    throw new Error('Email уже подтвержден');
  }

  // Проверяем количество попыток
  if (user.verificationAttempts >= MAX_VERIFICATION_ATTEMPTS) {
    throw new Error('Слишком много попыток. Запросите новый код.');
  }

  // Проверяем код
  const verificationCode = user.verificationCodes[0];

  if (!verificationCode) {
    // Увеличиваем счетчик попыток
    await prisma.user.update({
      where: { id: user.id },
      data: { verificationAttempts: { increment: 1 } },
    });

    throw new Error('Код не найден или истек. Запросите новый код.');
  }

  // Проверяем совпадение кода
  if (verificationCode.code !== code) {
    // Увеличиваем счетчик попыток в коде
    await prisma.verificationCode.update({
      where: { id: verificationCode.id },
      data: { attempts: { increment: 1 } },
    });

    // Увеличиваем счетчик попыток пользователя
    await prisma.user.update({
      where: { id: user.id },
      data: { verificationAttempts: { increment: 1 } },
    });

    // Если слишком много попыток, блокируем код
    if (verificationCode.attempts + 1 >= MAX_CODE_ATTEMPTS) {
      await prisma.verificationCode.update({
        where: { id: verificationCode.id },
        data: { used: true },
      });

      throw new Error('Код заблокирован из-за слишком многих попыток. Запросите новый код.');
    }

    const remainingAttempts = MAX_CODE_ATTEMPTS - (verificationCode.attempts + 1);
    throw new Error(`Неверный код. Осталось попыток: ${remainingAttempts}`);
  }

  // Код верный - активируем аккаунт
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
        verificationAttempts: 0,
      },
    }),
    prisma.verificationCode.update({
      where: { id: verificationCode.id },
      data: { used: true },
    }),
  ]);

  return user;
};

/**
 * Проверяет, можно ли отправить код повторно
 */
export const canResendCode = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || !user.lastCodeSentAt) {
    return { canResend: true, cooldown: 0 };
  }

  const timeSinceLastCode = Date.now() - new Date(user.lastCodeSentAt).getTime();
  const cooldownRemaining = RESEND_COOLDOWN_SECONDS * 1000 - timeSinceLastCode;

  if (cooldownRemaining > 0) {
    return {
      canResend: false,
      cooldown: Math.ceil(cooldownRemaining / 1000),
    };
  }

  return { canResend: true, cooldown: 0 };
};

