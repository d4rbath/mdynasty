# Настройка системы верификации email

## Установка зависимостей

```bash
cd server
npm install nodemailer
```

## Применение миграции базы данных

```bash
cd server
npm run prisma:migrate
# Или если нужно применить существующую миграцию:
npx prisma migrate deploy
```

## Настройка переменных окружения

Добавьте в файл `.env` в папке `server`:

```env
# Email настройки (для отправки кодов верификации)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Альтернативные имена (можно использовать вместо SMTP_USER/SMTP_PASS)
# EMAIL_USER=your-email@gmail.com
# EMAIL_PASSWORD=your-app-password

# Для разработки можно использовать консольный вывод вместо реальной отправки
# USE_CONSOLE_EMAIL=true  # Раскомментируйте для консольного режима
NODE_ENV=development
```

**Важно:** 
- `SMTP_USER` и `EMAIL_USER` - это одно и то же (email адрес)
- `SMTP_PASS` и `EMAIL_PASSWORD` - это одно и то же (пароль)
- Достаточно указать **одну пару**: либо `SMTP_USER`/`SMTP_PASS`, либо `EMAIL_USER`/`EMAIL_PASSWORD`
- Если указаны обе пары, приоритет у `SMTP_USER`/`SMTP_PASS`

### Настройка Gmail для отправки email

1. Включите двухфакторную аутентификацию в вашем Google аккаунте
2. Создайте пароль приложения:
   - Перейдите в настройки аккаунта Google
   - Безопасность → Пароли приложений
   - Создайте новый пароль для "Почта"
   - Используйте этот пароль в `SMTP_PASS` и `EMAIL_PASSWORD`

### Альтернативные SMTP сервисы

#### Mailtrap (для разработки)
```env
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your-mailtrap-user
SMTP_PASS=your-mailtrap-password
```

#### SendGrid
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
```

## Режим разработки

В режиме разработки (`USE_CONSOLE_EMAIL=true` или `NODE_ENV=development`) коды верификации выводятся в консоль сервера вместо отправки на email. Это удобно для тестирования без настройки SMTP.

## Проверка работы

1. Запустите сервер: `npm run dev`
2. Попробуйте зарегистрироваться через форму регистрации
3. Проверьте консоль сервера (в режиме разработки) или email (в продакшене)
4. Введите код верификации для завершения регистрации

## Безопасность

- Коды действительны 15 минут
- Максимум 5 попыток ввода кода на пользователя
- Максимум 3 попытки ввода на один код
- Минимум 60 секунд между повторными отправками
- Максимум 3 кода в час на один email

## API эндпоинты

- `POST /api/auth/register` - Регистрация (отправляет код)
- `POST /api/auth/verify-email` - Подтверждение email кодом
- `POST /api/auth/resend-verification` - Повторная отправка кода
- `GET /api/auth/verification-status/:userId` - Проверка статуса верификации

## Защищенные роуты

Следующие роуты требуют подтвержденного email:
- Открытие кейсов
- Продажа предметов
- Получение ежедневного бонуса
- Активация промокодов
- Пополнение баланса


