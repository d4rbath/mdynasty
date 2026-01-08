import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Настройка Google Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/api/auth/google/callback',
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value;
      
      if (!email) {
        return done(new Error('Email не получен от Google'), null);
      }

      // Проверяем, существует ли пользователь с таким googleId
      let user = await prisma.user.findUnique({
        where: { googleId: profile.id }
      });

      if (!user) {
        // Проверяем, есть ли пользователь с таким email
        user = await prisma.user.findUnique({
          where: { email }
        });

        if (user) {
          // Если пользователь есть, но не через Google - связываем аккаунты
          user = await prisma.user.update({
            where: { id: user.id },
            data: {
              googleId: profile.id,
              googleProfile: JSON.stringify(profile),
              isGoogleUser: true,
              // Обновляем аватар если его нет
              avatar: user.avatar || profile.photos?.[0]?.value
            }
          });
        } else {
          // Создаем нового пользователя
          // Генерируем уникальный username из displayName
          let baseUsername = profile.displayName?.replace(/[^a-zA-Z0-9_А-Яа-яЁё]/g, '') || 'user';
          let username = baseUsername;
          let counter = 1;
          
          // Проверяем уникальность username
          while (await prisma.user.findUnique({ where: { username } })) {
            username = `${baseUsername}${counter}`;
            counter++;
          }

          user = await prisma.user.create({
            data: {
              email,
              username,
              avatar: profile.photos?.[0]?.value,
              googleId: profile.id,
              googleProfile: JSON.stringify(profile),
              isGoogleUser: true,
              passwordHash: null, // Пароль не требуется для Google-пользователей
              balance: 1000
            }
          });
        }
      } else {
        // Обновляем профиль Google при каждом входе
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleProfile: JSON.stringify(profile),
            // Обновляем аватар если пользователь использует Google аватар
            avatar: user.avatar?.includes('googleusercontent') ? profile.photos?.[0]?.value : user.avatar
          }
        });
      }

      // Генерируем JWT токен
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      return done(null, { user, token });
    } catch (error) {
      console.error('Google OAuth error:', error);
      return done(error, null);
    }
  }
));

// Сериализация пользователя (не используется с JWT, но требуется для passport)
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

export default passport;


