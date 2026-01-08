# 🚀 Гайд по запуску проекта MDynasty

## 📋 Что нужно делать каждый раз для запуска проекта

### Вариант 1: Ручной запуск (для разработки)

#### Шаг 1: Запуск PostgreSQL
Убедитесь, что PostgreSQL сервер запущен:
- **Windows:** PostgreSQL должен быть запущен как служба (проверьте в "Службы")

#### Шаг 2: Запуск бэкенда (сервер)
```bash
cd server
npm run dev
```
Сервер будет доступен на `http://localhost:3001`

#### Шаг 3: Запуск фронтенда (клиент)
Откройте **новый** терминал:
```bash
npm run dev
```
Фронтенд будет доступен на `http://localhost:5173`

---

### Вариант 2: Использование скриптов (рекомендуется)

#### Windows (PowerShell)
```powershell
.\start.ps1
```

#### Linux/Mac
```bash
chmod +x start.sh
./start.sh
```

---

## 🔧 Первоначальная настройка (только один раз)

### 1. Установка зависимостей

**Бэкенд:**
```bash
cd server
npm install
```

**Фронтенд:**
```bash
npm install
```

### 2. Настройка базы данных

1. **Создайте базу данных:**
   ```bash
   # Через psql
   psql -U postgres
   CREATE DATABASE mdynasty;
   \q
   ```

2. **Настройте `.env` файл в папке `server/`:**
   ```env
   DATABASE_URL="postgresql://mdynasty_user:103110@localhost:5432/mdynasty?schema=public"
   JWT_SECRET="your_super_secret_jwt_key_mdynasty_2024"
   PORT=3001
   NODE_ENV=development
   CLIENT_URL="http://localhost:5173"
   ```

3. **Примените схему базы данных:**
   ```bash
   cd server
   npm run prisma:push
   ```

4. **Заполните базу данных начальными данными:**
   ```bash
   npm run prisma:seed
   ```

---

## ✅ Проверка работы

### 1. Проверка бэкенда
Откройте в браузере: `http://localhost:3001/api/health`
Должно вернуть: `{"status":"ok","message":"Server is running"}`

### 2. Проверка API кейсов
Откройте: `http://localhost:3001/api/cases`
Должен вернуться JSON с массивом кейсов.

### 3. Проверка фронтенда
Откройте: `http://localhost:5173`
Должна открыться главная страница сайта.

---

## 🗄️ Работа с базой данных

### Просмотр данных через Prisma Studio
```bash
cd server
npm run prisma:studio
```
Откроется веб-интерфейс на `http://localhost:5555` для просмотра и редактирования данных.

### Просмотр данных через pgAdmin 4
См. раздел **"Настройка pgAdmin 4"** ниже.

### Очистка и перезаполнение базы данных
```bash
cd server
npm run prisma:seed
```
⚠️ **Внимание:** Это удалит все существующие данные и создаст новые!

---

## 🔄 Часто используемые команды

### Бэкенд
- `npm run dev` - Запуск сервера в режиме разработки
- `npm run start` - Запуск сервера в продакшн режиме
- `npm run test:db` - Тест подключения к базе данных
- `npm run prisma:studio` - Открыть Prisma Studio
- `npm run prisma:seed` - Заполнить базу данных
- `npm run kill-port` - Освободить порт 3001

### Фронтенд
- `npm run dev` - Запуск в режиме разработки
- `npm run build` - Сборка для продакшна
- `npm run preview` - Просмотр продакшн сборки

---

## 🐛 Решение проблем

### Порт 3001 занят
```bash
cd server
npm run kill-port
```

### База данных не подключена
1. Проверьте, что PostgreSQL запущен
2. Проверьте `DATABASE_URL` в `server/.env`
3. Проверьте подключение: `cd server && npm run test:db`

### Ошибка "Таблица не существует"
```bash
cd server
npm run prisma:push
npm run prisma:seed
```

### Ошибка "Failed to fetch" на фронтенде
1. Убедитесь, что бэкенд запущен на `http://localhost:3001`
2. Проверьте CORS настройки в `server/server.js`
3. Проверьте консоль браузера (F12) для детальных ошибок

---

## 📝 Тестовый пользователь

После выполнения `prisma:seed` создается тестовый пользователь:
- **Email:** `test@example.com`
- **Пароль:** `password123`
- **Баланс:** 5000 MDY

---

## 🎯 Быстрый чеклист перед запуском

- [ ] PostgreSQL запущен
- [ ] База данных `mdynasty` создана
- [ ] Файл `server/.env` настроен
- [ ] Зависимости установлены (`npm install` в корне и в `server/`)
- [ ] Схема базы данных применена (`npm run prisma:push`)
- [ ] База данных заполнена (`npm run prisma:seed`)
- [ ] Порт 3001 свободен
- [ ] Порт 5173 свободен

---

## 📚 Дополнительная документация

- [QUICK_START.md](QUICK_START.md) - Быстрый старт
- [server/README.md](server/README.md) - Документация бэкенда
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Решение проблем

