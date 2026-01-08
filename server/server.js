/* eslint-env node */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import passport from './middleware/passport.js';
import authRoutes from './routes/auth.js';
import casesRoutes from './routes/cases.js';
import userRoutes from './routes/user.js';
import promoRoutes from './routes/promo.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Инициализация Passport
app.use(passport.initialize());

app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  if (req.method === 'POST' || req.method === 'PUT') {
    console.log('  Body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cases', casesRoutes);
app.use('/api/user', userRoutes);
app.use('/api/promo', promoRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'MDynasty API Server',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me'
      },
      cases: {
        getAll: 'GET /api/cases',
        getById: 'GET /api/cases/:id',
        open: 'POST /api/cases/:id/open'
      },
      user: {
        inventory: 'GET /api/user/inventory',
        balance: 'GET /api/user/balance',
        deposit: 'POST /api/user/deposit',
        transactions: 'GET /api/user/transactions'
      }
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Внутренняя ошибка сервера',
  });
});

app.use((req, res) => {
  if (req.path.includes('favicon') || req.path.includes('.')) {
    return res.status(404).send('Not found');
  }
  res.status(404).json({ 
    error: 'Маршрут не найден',
    path: req.path,
    method: req.method,
    availableEndpoints: '/api/health, /api/auth/*, /api/cases/*, /api/user/*'
  });
});

// Запуск сервера
const server = app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 CORS enabled for: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
  console.log(`💾 Database: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}`);
  console.log(`\n📍 Health check: http://localhost:${PORT}/api/health\n`);
});

// Обработка ошибок при запуске
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`\n❌ Ошибка: Порт ${PORT} уже занят!`);
    console.error(`\n💡 Решения:`);
    console.error(`   1. Остановите процесс, использующий порт ${PORT}`);
    console.error(`   2. Или запустите: npm run kill-port`);
    console.error(`   3. Или измените PORT в .env файле\n`);
    process.exit(1);
  } else {
    console.error('Ошибка сервера:', error);
    process.exit(1);
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 Получен сигнал SIGTERM, останавливаем сервер...');
  server.close(() => {
    console.log('✅ Сервер остановлен');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n🛑 Получен сигнал SIGINT (Ctrl+C), останавливаем сервер...');
  server.close(() => {
    console.log('✅ Сервер остановлен');
    process.exit(0);
  });
});

