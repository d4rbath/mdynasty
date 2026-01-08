# Настройка сервера

## Шаг 1: Установка зависимостей

```bash
npm install
```

## Шаг 2: Настройка переменных окружения

Создайте файл `.env` в папке `server/` (или скопируйте из `.env.example`):

```env
DATABASE_URL="postgresql://ваш_пользователь:ваш_пароль@localhost:5432/mdynasty?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV=development
CLIENT_URL="http://localhost:5173"
```

**Важно:** Замените `ваш_пользователь` и `ваш_пароль` на ваши данные PostgreSQL.

## Шаг 3: Создание базы данных

Убедитесь, что PostgreSQL запущен, затем создайте базу данных:

```bash
# Windows (если PostgreSQL в PATH)
createdb mdynasty

# Или через psql
psql -U postgres
CREATE DATABASE mdynasty;
\q
```

## Шаг 4: Генерация Prisma Client

```bash
npm run prisma:generate
```

## Шаг 5: Запуск миграций

```bash
npm run prisma:migrate
```

При первом запуске Prisma спросит имя миграции. Введите что-то вроде `init` или просто нажмите Enter.

## Шаг 6: Заполнение начальными данными (опционально)

```bash
npm run prisma:seed
```

Это создаст тестового пользователя и начальные кейсы/руны.

## Шаг 7: Запуск сервера

```bash
npm run dev
```

Сервер должен запуститься на `http://localhost:3001`

## Проверка работы

Откройте в браузере: `http://localhost:3001/api/health`

Должен вернуться JSON:
```json
{"status":"ok","message":"Server is running"}
```

## Решение проблем

### Ошибка: "@prisma/client did not initialize yet"

**Решение:** Запустите `npm run prisma:generate`

### Ошибка: "Can't reach database server"

**Решение:** 
1. Убедитесь, что PostgreSQL запущен
2. Проверьте правильность DATABASE_URL в `.env`
3. Проверьте, что база данных `mdynasty` создана

### Ошибка: "P1001: Can't reach database server"

**Решение:**
1. Проверьте, что PostgreSQL запущен: `pg_isready` или проверьте службы Windows
2. Убедитесь, что порт 5432 не занят
3. Проверьте права доступа пользователя к базе данных

### Ошибка при миграции

**Решение:**
1. Убедитесь, что база данных существует
2. Проверьте права пользователя на создание таблиц
3. Попробуйте удалить папку `prisma/migrations` и запустить миграцию заново (если база данных пустая)

## Полезные команды

- `npm run prisma:studio` - Открыть Prisma Studio для просмотра данных
- `npm run prisma:migrate reset` - Сбросить базу данных и применить миграции заново
- `npm run prisma:generate` - Регенерировать Prisma Client после изменения schema


