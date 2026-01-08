# ⚡ Быстрая справка по запуску проекта

## 🚀 Ежедневный запуск проекта

### Вариант 1: Автоматический (рекомендуется)
```powershell
# Windows
.\start.ps1

# Linux/Mac
chmod +x start.sh
./start.sh
```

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

## 📋 Чеклист перед первым запуском

- [ ] PostgreSQL установлен и запущен
- [ ] База данных `mdynasty` создана
- [ ] Файл `server/.env` настроен
- [ ] Зависимости установлены: `npm install` (в корне и в `server/`)
- [ ] Схема БД применена: `cd server && npm run prisma:push`
- [ ] БД заполнена данными: `cd server && npm run prisma:seed`

---

## 🔍 Проверка работы

- **Бэкенд:** http://localhost:3001/api/health
- **Фронтенд:** http://localhost:5173
- **API кейсов:** http://localhost:3001/api/cases

---

## 🗄️ Работа с базой данных

### Prisma Studio (веб-интерфейс)
```bash
cd server
npm run prisma:studio
```
Откроется на http://localhost:5555

### pgAdmin 4
См. [PGADMIN_GUIDE.md](PGADMIN_GUIDE.md)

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

## 🐛 Решение проблем

### Порт занят
```bash
cd server
npm run kill-port
```

### БД не подключена
```bash
cd server
npm run test:db
```

### Таблицы не существуют
```bash
cd server
npm run prisma:push
npm run prisma:seed
```

---

## 📚 Полная документация

- [START_GUIDE.md](START_GUIDE.md) - Подробный гайд по запуску
- [PGADMIN_GUIDE.md](PGADMIN_GUIDE.md) - Работа с pgAdmin 4
- [QUICK_START.md](QUICK_START.md) - Быстрый старт
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Решение проблем

---

## 👤 Тестовый пользователь

- **Email:** test@example.com
- **Пароль:** password123
- **Баланс:** 5000 MDY


