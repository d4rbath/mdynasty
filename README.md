# MDynasty - Проект с кейсами и предметами

Полнофункциональное приложение для открытия кейсов с React фронтендом и Node.js бэкендом.

## 🚀 Быстрый старт

### Вариант 1: Автоматический запуск (рекомендуется)
```powershell
# Windows
.\start.ps1


### Вариант 2: Ручной запуск

**Терминал 1 - Бэкенд:**
```bash
cd server
npm run dev
```

**Терминал 2 - Фронтенд:**
```bash
npm run dev
```

---

## 📚 Документация

- **[START_GUIDE.md](START_GUIDE.md)** - 📖 Подробный гайд по запуску и настройке проекта
- **[PGADMIN_GUIDE.md](PGADMIN_GUIDE.md)** - 🗄️ Гайд по работе с PostgreSQL через pgAdmin 4
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - ⚡ Быстрая справка по командам
- **[QUICK_START.md](QUICK_START.md)** - 🏃 Быстрый старт для новых разработчиков
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - 🐛 Решение проблем

---

## 📋 Первоначальная настройка (только один раз)

1. **Установите зависимости:**
   ```bash
   # В корне проекта
   npm install
   
   # В папке server
   cd server
   npm install
   ```

2. **Настройте базу данных:**
   - Создайте базу данных `mdynasty` в PostgreSQL
   - Настройте `server/.env` файл с данными подключения
   - Примените схему: `npm run prisma:push`
   - Заполните данными: `npm run prisma:seed`

3. **Запустите проект:**
   ```bash
   # Используйте скрипт start.ps1 (Windows) или start.sh (Linux/Mac)
   # Или запустите вручную (см. выше)
   ```

Подробнее см. [START_GUIDE.md](START_GUIDE.md)

---

## 🔍 Проверка работы

- **Бэкенд:** http://localhost:3001/api/health
- **Фронтенд:** http://localhost:5173
- **API кейсов:** http://localhost:3001/api/cases

---

## 👤 Тестовый пользователь

После выполнения `prisma:seed`:
- **Email:** `test@example.com`
- **Пароль:** `password123`
- **Баланс:** 5000 MDY

---

## 🛠️ Полезные команды

### Бэкенд
```bash
cd server
npm run dev              # Запуск сервера
npm run test:db          # Тест подключения к БД
npm run prisma:studio    # Открыть Prisma Studio
npm run prisma:seed      # Заполнить БД данными
npm run kill-port        # Освободить порт 3001
```

### Фронтенд
```bash
npm run dev      # Запуск в режиме разработки
npm run build    # Сборка для продакшна
```

---

## 🗄️ Работа с базой данных

### Prisma Studio (веб-интерфейс)
```bash
cd server
npm run prisma:studio
```
Откроется на http://localhost:5555

### pgAdmin 4
См. подробный гайд: [PGADMIN_GUIDE.md](PGADMIN_GUIDE.md)

---

## 📦 Структура проекта

```
mdynasty-project/
├── server/          # Node.js + Express + PostgreSQL + Prisma
│   ├── prisma/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   └── server.js
└── src/             # React фронтенд
    ├── components/
    ├── pages/
    ├── services/
    └── App.jsx
```

---

## 🎯 Функциональность

### Бэкенд
- ✅ Аутентификация (JWT)
- ✅ Управление пользователями
- ✅ Система кейсов с предметами
- ✅ Открытие кейсов с рандомизацией
- ✅ Инвентарь пользователя
- ✅ Система баланса и транзакций
- ✅ История открытий кейсов

### Фронтенд
- ✅ Регистрация и вход
- ✅ Просмотр кейсов
- ✅ Открытие кейсов
- ✅ Отображение баланса
- ✅ Интеграция с API

---

## 🔌 API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Получение данных пользователя

### Кейсы
- `GET /api/cases` - Получить все кейсы
- `GET /api/cases/:id` - Получить кейс по ID
- `POST /api/cases/:id/open` - Открыть кейс

### Пользователь
- `GET /api/user/inventory` - Получить инвентарь
- `GET /api/user/balance` - Получить баланс
- `POST /api/user/deposit` - Пополнить баланс
- `GET /api/user/transactions` - Получить историю транзакций

---

## 🛠️ Технологии

### Бэкенд
- Node.js
- Express
- PostgreSQL
- Prisma ORM
- JWT (jsonwebtoken)
- bcrypt

### Фронтенд
- React
- React Router
- Vite

---

## 🐛 Решение проблем

См. [TROUBLESHOOTING.md](TROUBLESHOOTING.md) или [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

---

## 📝 Дополнительная документация

Подробная документация по бэкенду находится в `server/README.md`
