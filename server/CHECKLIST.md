# Чеклист настройки сервера

Используйте этот чеклист для проверки настройки сервера:

## ✅ Базовая настройка

- [ ] Установлены зависимости (`npm install`)
- [ ] Создан файл `.env` с правильными настройками
- [ ] PostgreSQL запущен и доступен
- [ ] База данных `mdynasty` создана

## ✅ База данных

- [ ] Prisma Client сгенерирован (`npm run prisma:generate`)
- [ ] Таблицы созданы (`npm run prisma:push` или `npm run prisma:migrate`)
- [ ] Данные заполнены (`npm run prisma:seed`)

## ✅ Проверка работы

- [ ] Сервер запускается без ошибок (`npm run dev`)
- [ ] Health check работает: `http://localhost:3001/api/health`
- [ ] API возвращает кейсы: `http://localhost:3001/api/cases`
- [ ] Тестовый скрипт проходит: `npm run test:db`

## ✅ Тестовые данные

После выполнения seed должны быть:
- [ ] Тестовый пользователь: `test@example.com` / `password123`
- [ ] 10 кейсов в базе
- [ ] 5 предметов (рун) в базе

## 🔧 Решение проблем

### Проблема: "Порт 3001 занят"
```bash
npm run kill-port
```

### Проблема: "Таблицы не существуют"
```bash
npm run prisma:push
npm run prisma:seed
```

### Проблема: "Нет прав для создания shadow database"
Используйте `prisma db push` вместо `prisma migrate dev`:
```bash
npm run prisma:push
```

### Проблема: "База данных пуста"
```bash
npm run prisma:seed
```

## 📝 Быстрая команда для полной настройки

```bash
# 1. Установка зависимостей
npm install

# 2. Генерация Prisma Client
npm run prisma:generate

# 3. Создание таблиц
npm run prisma:push

# 4. Заполнение данными
npm run prisma:seed

# 5. Запуск сервера
npm run dev
```

## ✅ Финальная проверка

Откройте в браузере:
- `http://localhost:3001/` - информация об API
- `http://localhost:3001/api/health` - health check
- `http://localhost:3001/api/cases` - список кейсов

Все должны возвращать данные без ошибок!





