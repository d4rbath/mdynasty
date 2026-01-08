# Быстрый старт

## Шаг 1: Настройка базы данных

1. Установите PostgreSQL (если еще не установлен)
2. Создайте базу данных:
```bash
createdb mdynasty
```

## Шаг 2: Настройка бэкенда

1. Перейдите в папку server:
```bash
cd server
```

2. Установите зависимости:
```bash
npm install
```

3. Создайте файл `.env`:
```bash
# Windows (PowerShell)
if (Test-Path .env.example) { Copy-Item .env.example .env } else { New-Item .env }

# Linux/Mac
cp .env.example .env 2>/dev/null || touch .env
```

4. Отредактируйте `.env` файл и укажите правильные данные для PostgreSQL:
```env
DATABASE_URL="postgresql://ваш_пользователь:ваш_пароль@localhost:5432/mdynasty?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV=development
CLIENT_URL="http://localhost:5173"
```

5. **Создайте базу данных PostgreSQL:**
```bash
# Windows (если PostgreSQL в PATH)
createdb mdynasty

# Или через psql
psql -U postgres
CREATE DATABASE mdynasty;
\q
```

6. **Сгенерируйте Prisma Client:**
```bash
npm run prisma:generate
```

7. **Создайте таблицы в базе данных:**
```bash
npm run prisma:push
```

**Примечание:** Если у вас нет прав на создание shadow database, используйте `prisma db push` вместо `prisma migrate dev`. Для продакшена используйте миграции.

8. **Заполните базу данных начальными данными:**
```bash
npm run prisma:seed
```

9. **Запустите сервер:**
```bash
npm run dev
```

Вы должны увидеть:
```
🚀 Server is running on http://localhost:3001
📊 Environment: development
🌐 CORS enabled for: http://localhost:5173
💾 Database: Connected
```

## Шаг 3: Настройка фронтенда

1. В корне проекта создайте файл `.env`:
```env
VITE_API_URL=http://localhost:3001/api
```

2. Установите зависимости (если еще не установлены):
```bash
npm install
```

3. Запустите фронтенд:
```bash
npm run dev
```

Фронтенд будет доступен на `http://localhost:5173`

## Шаг 4: Проверка работы

1. Откройте браузер и перейдите на `http://localhost:5173`
2. Попробуйте зарегистрироваться или войти
3. Тестовый пользователь:
   - Email: `test@example.com`
   - Password: `password123`

## Решение проблем

Если видите ошибку "Failed to fetch":

1. ✅ Убедитесь, что сервер запущен (проверьте терминал с бэкендом)
2. ✅ Проверьте, что в `.env` файле указан правильный `VITE_API_URL`
3. ✅ Откройте `http://localhost:3001/api/health` в браузере - должно вернуть `{"status":"ok"}`
4. ✅ Проверьте консоль браузера (F12) для детальных ошибок
5. ✅ Проверьте логи сервера в терминале

Подробнее см. [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

