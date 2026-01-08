# Решение проблем сервера

## Ошибка: "EADDRINUSE: address already in use :::3001"

Эта ошибка означает, что порт 3001 уже занят другим процессом.

### Решение 1: Автоматическое освобождение порта

```bash
npm run kill-port
```

Этот скрипт автоматически найдет и остановит процесс, использующий порт 3001.

### Решение 2: Ручное освобождение порта (Windows)

1. Найдите процесс, использующий порт:
```bash
netstat -ano | findstr :3001
```

2. Остановите процесс по PID:
```bash
taskkill /F /PID <PID>
```

Например, если PID = 12345:
```bash
taskkill /F /PID 12345
```

### Решение 3: Изменить порт

Если вы не можете остановить процесс, измените порт в `.env`:

```env
PORT=3002
```

Не забудьте также обновить `VITE_API_URL` в корневом `.env`:
```env
VITE_API_URL=http://localhost:3002/api
```

### Решение 4: Linux/Mac

```bash
# Найти процесс
lsof -i :3001

# Остановить процесс
kill -9 <PID>
```

## Ошибка: "Can't reach database server"

### Проверка подключения к PostgreSQL

1. Убедитесь, что PostgreSQL запущен:
```bash
# Windows (проверка службы)
services.msc
# Найдите "postgresql" и убедитесь, что служба запущена

# Linux
sudo systemctl status postgresql

# Mac
brew services list | grep postgresql
```

2. Проверьте подключение:
```bash
psql -U postgres -d mdynasty
```

3. Проверьте `DATABASE_URL` в `.env`:
```env
DATABASE_URL="postgresql://пользователь:пароль@localhost:5432/mdynasty?schema=public"
```

## Ошибка: "Prisma schema validation"

### Решение

1. Проверьте схему:
```bash
npx prisma format
```

2. Регенерируйте клиент:
```bash
npm run prisma:generate
```

## Ошибка: "Migration failed"

### Решение

1. Сбросьте базу данных (осторожно! Удалит все данные):
```bash
npm run prisma:migrate reset
```

2. Или создайте новую миграцию:
```bash
npm run prisma:migrate
```

## Ошибка: "JWT_SECRET is not defined"

### Решение

Убедитесь, что в `.env` есть:
```env
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
```

## Полезные команды

```bash
# Освободить порт
npm run kill-port

# Регенерировать Prisma Client
npm run prisma:generate

# Применить миграции
npm run prisma:migrate

# Заполнить данными
npm run prisma:seed

# Открыть Prisma Studio
npm run prisma:studio

# Проверить подключение к БД
npx prisma db pull
```

## Проверка работы сервера

1. Health check:
```bash
curl http://localhost:3001/api/health
```

2. Проверка корневого маршрута:
```bash
curl http://localhost:3001/
```

3. Проверка кейсов:
```bash
curl http://localhost:3001/api/cases
```

## Логи

Все запросы логируются в консоль сервера. Проверяйте логи для диагностики проблем.

Формат логов:
```
[2024-01-01T12:00:00.000Z] GET /api/health
```





