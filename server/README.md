# MDynasty Backend Server

Node.js + Express + PostgreSQL + Prisma сервер для MDynasty проекта.

## Требования

- Node.js (v18 или выше)
- PostgreSQL (v14 или выше)
- npm или yarn

## Установка

1. Установите зависимости:
```bash
cd server
npm install
```

2. Создайте файл `.env` на основе `.env.example`:
```bash
cp .env.example .env
```

3. Настройте переменные окружения в `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/mdynasty?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV=development
CLIENT_URL="http://localhost:5173"
```

4. Создайте базу данных PostgreSQL:
```bash
createdb mdynasty
```

5. Запустите миграции Prisma:
```bash
npm run prisma:migrate
```

6. Заполните базу данных начальными данными:
```bash
npm run prisma:seed
```

## Запуск

### Разработка
```bash
npm run dev
```

### Продакшн
```bash
npm start
```

## API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Получение данных пользователя

### Кейсы
- `GET /api/cases` - Получить все кейсы
- `GET /api/cases/:id` - Получить кейс по ID
- `POST /api/cases/:id/open` - Открыть кейс (требует аутентификации)

### Пользователь
- `GET /api/user/inventory` - Получить инвентарь (требует аутентификации)
- `GET /api/user/balance` - Получить баланс (требует аутентификации)
- `POST /api/user/deposit` - Пополнить баланс (требует аутентификации)
- `GET /api/user/transactions` - Получить историю транзакций (требует аутентификации)

## Структура проекта

```
server/
├── prisma/
│   ├── schema.prisma      # Схема базы данных
│   └── seed.js            # Начальные данные
├── routes/
│   ├── auth.js            # Маршруты аутентификации
│   ├── cases.js           # Маршруты кейсов
│   └── user.js            # Маршруты пользователя
├── middleware/
│   ├── auth.js            # Middleware аутентификации
│   └── validation.js      # Middleware валидации
├── utils/
│   └── caseOpening.js     # Логика открытия кейсов
├── server.js              # Основной файл сервера
└── package.json
```

## База данных

Используется Prisma ORM для работы с PostgreSQL. Для просмотра данных можно использовать Prisma Studio:

```bash
npm run prisma:studio
```

## Тестовый пользователь

После выполнения seed создается тестовый пользователь:
- Email: `test@example.com`
- Password: `password123`
- Баланс: 5000 MDY


