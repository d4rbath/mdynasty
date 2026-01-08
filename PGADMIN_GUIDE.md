# 🗄️ Гайд по работе с PostgreSQL через pgAdmin 4

## 📥 Установка pgAdmin 4

### Windows
1. Скачайте установщик с официального сайта: https://www.pgadmin.org/download/
2. Запустите установщик и следуйте инструкциям
3. После установки pgAdmin 4 запустится автоматически


---

## 🔐 Первый запуск и настройка

### 1. Установка мастер-пароля
При первом запуске pgAdmin 4 попросит установить мастер-пароль. Этот пароль будет использоваться для защиты сохраненных паролей подключений к базам данных.

**Рекомендация:** Запомните или сохраните этот пароль в надежном месте!

### 2. Добавление сервера PostgreSQL

#### Шаг 1: Правый клик на "Servers"
1. В левой панели найдите "Servers"
2. Кликните правой кнопкой мыши
3. Выберите "Register" → "Server..."

#### Шаг 2: Вкладка "General"
- **Name:** `MDynasty Local` (или любое другое имя)
- **Server group:** `Servers`
- **Comments:** (опционально) "Локальная база данных для проекта MDynasty"

#### Шаг 3: Вкладка "Connection"
Заполните данные из вашего `.env` файла:

- **Host name/address:** `localhost`
- **Port:** `5432`
- **Maintenance database:** `postgres` (или `mdynasty`)
- **Username:** `mdynasty_user` (из вашего DATABASE_URL)
- **Password:** `103110` (из вашего DATABASE_URL)
- **Save password:** ✅ Отметьте галочку, чтобы не вводить пароль каждый раз

#### Шаг 4: Сохранение
Нажмите кнопку "Save"

---

## 📊 Просмотр базы данных MDynasty

### Подключение к базе данных
1. В левой панели разверните "Servers"
2. Разверните "MDynasty Local"
3. Разверните "Databases"
4. Разверните "mdynasty"
5. Разверните "Schemas"
6. Разверните "public"
7. Разверните "Tables"

### Просмотр таблиц

#### Таблица `users` (Пользователи)
- `id` - UUID пользователя
- `email` - Email пользователя
- `password_hash` - Хэш пароля
- `balance` - Баланс пользователя
- `created_at` - Дата создания
- `updated_at` - Дата обновления

#### Таблица `cases` (Кейсы)
- `id` - UUID кейса
- `name` - Название кейса
- `description` - Описание
- `price` - Цена кейса
- `image` - Путь к изображению
- `rarity` - Редкость (COMMON, RARE, EPIC, LEGENDARY)
- `created_at` - Дата создания
- `updated_at` - Дата обновления

#### Таблица `items` (Предметы)
- `id` - UUID предмета
- `name` - Название предмета
- `description` - Описание
- `image` - Путь к изображению
- `rarity` - Редкость
- `created_at` - Дата создания
- `updated_at` - Дата обновления

#### Таблица `case_items` (Связь кейсов и предметов)
- `id` - UUID связи
- `case_id` - ID кейса (внешний ключ)
- `item_id` - ID предмета (внешний ключ)
- `drop_chance` - Шанс выпадения (0-100)

#### Таблица `inventory_items` (Инвентарь пользователей)
- `id` - UUID записи
- `user_id` - ID пользователя (внешний ключ)
- `item_id` - ID предмета (внешний ключ)
- `quantity` - Количество предметов
- `created_at` - Дата создания

#### Таблица `transactions` (Транзакции)
- `id` - UUID транзакции
- `user_id` - ID пользователя (внешний ключ)
- `type` - Тип транзакции (DEPOSIT, WITHDRAW, CASE_PURCHASE, CASE_OPENING)
- `amount` - Сумма транзакции
- `description` - Описание
- `created_at` - Дата создания

#### Таблица `case_openings` (История открытий кейсов)
- `id` - UUID записи
- `user_id` - ID пользователя (внешний ключ)
- `case_id` - ID кейса (внешний ключ)
- `item_id` - ID выпавшего предмета (внешний ключ)
- `created_at` - Дата открытия

---

## 🔍 Полезные операции в pgAdmin 4

### Просмотр данных таблицы
1. Правый клик на таблице (например, `users`)
2. Выберите "View/Edit Data" → "All Rows"
3. Откроется вкладка с данными таблицы

### Выполнение SQL запросов
1. Правый клик на базе данных `mdynasty`
2. Выберите "Query Tool"
3. Введите SQL запрос, например:
   ```sql
   SELECT * FROM users;
   SELECT * FROM cases ORDER BY price;
   SELECT c.name, c.price, COUNT(ci.item_id) as items_count 
   FROM cases c 
   LEFT JOIN case_items ci ON c.id = ci.case_id 
   GROUP BY c.id, c.name, c.price;
   ```
4. Нажмите F5 или кнопку "Execute"

### Просмотр структуры таблицы
1. Правый клик на таблице
2. Выберите "Properties"
3. Перейдите на вкладку "Columns" для просмотра колонок
4. Перейдите на вкладку "Constraints" для просмотра ограничений

### Экспорт данных
1. Правый клик на таблице
2. Выберите "Backup..."
3. Выберите формат (например, CSV)
4. Укажите путь для сохранения
5. Нажмите "Backup"

### Импорт данных
1. Правый клик на таблице
2. Выберите "Restore..."
3. Выберите файл для импорта
4. Нажмите "Restore"

---

## 📝 Полезные SQL запросы

### Просмотр всех пользователей
```sql
SELECT id, email, balance, created_at 
FROM users 
ORDER BY created_at DESC;
```

### Просмотр всех кейсов с количеством предметов
```sql
SELECT 
    c.id,
    c.name,
    c.price,
    c.rarity,
    COUNT(ci.item_id) as items_count
FROM cases c
LEFT JOIN case_items ci ON c.id = ci.case_id
GROUP BY c.id, c.name, c.price, c.rarity
ORDER BY c.price;
```

### Просмотр инвентаря пользователя
```sql
SELECT 
    u.email,
    i.name as item_name,
    i.rarity,
    inv.quantity
FROM inventory_items inv
JOIN users u ON inv.user_id = u.id
JOIN items i ON inv.item_id = i.id
WHERE u.email = 'test@example.com'
ORDER BY i.rarity, i.name;
```

### Просмотр истории транзакций пользователя
```sql
SELECT 
    t.type,
    t.amount,
    t.description,
    t.created_at
FROM transactions t
JOIN users u ON t.user_id = u.id
WHERE u.email = 'test@example.com'
ORDER BY t.created_at DESC
LIMIT 20;
```

### Просмотр истории открытий кейсов
```sql
SELECT 
    u.email,
    c.name as case_name,
    i.name as item_name,
    i.rarity,
    co.created_at
FROM case_openings co
JOIN users u ON co.user_id = u.id
JOIN cases c ON co.case_id = c.id
JOIN items i ON co.item_id = i.id
ORDER BY co.created_at DESC
LIMIT 20;
```

### Обновление баланса пользователя
```sql
UPDATE users 
SET balance = 10000 
WHERE email = 'test@example.com';
```

### Очистка инвентаря пользователя
```sql
DELETE FROM inventory_items 
WHERE user_id = (SELECT id FROM users WHERE email = 'test@example.com');
```

---

## 🛠️ Полезные советы

### 1. Сохранение часто используемых запросов
1. В Query Tool введите ваш SQL запрос
2. Нажмите "Save" (иконка дискеты)
3. Укажите имя файла
4. В следующий раз откройте сохраненный файл через "Open File"

### 2. Автодополнение SQL
pgAdmin 4 поддерживает автодополнение SQL. Начните вводить название таблицы и нажмите `Ctrl+Space` для автодополнения.

### 3. Форматирование SQL
В Query Tool нажмите `Shift+Alt+F` для форматирования SQL кода.

### 4. Поиск по базе данных
1. Правый клик на базе данных `mdynasty`
2. Выберите "Find Object..."
3. Введите название таблицы, функции и т.д.
4. Нажмите "Search"

### 5. Просмотр зависимостей
1. Правый клик на таблице
2. Выберите "Dependencies" для просмотра зависимых объектов
3. Выберите "Dependents" для просмотра объектов, зависящих от этой таблицы

---

## 🔒 Безопасность

### Рекомендации по безопасности
1. **Не храните пароли в открытом виде** - используйте мастер-пароль pgAdmin 4
2. **Ограничьте доступ** - не предоставляйте доступ к pgAdmin 4 всем пользователям
3. **Резервное копирование** - регулярно делайте бэкапы базы данных
4. **Обновления** - регулярно обновляйте pgAdmin 4 и PostgreSQL

### Резервное копирование базы данных
1. Правый клик на базе данных `mdynasty`
2. Выберите "Backup..."
3. Укажите имя файла (например, `mdynasty_backup_2024.sql`)
4. Выберите формат: "Plain" или "Custom"
5. Нажмите "Backup"

### Восстановление базы данных
1. Правый клик на базе данных `mdynasty`
2. Выберите "Restore..."
3. Выберите файл бэкапа
4. Нажмите "Restore"

---

## 🐛 Решение проблем

### Не могу подключиться к серверу
1. Проверьте, что PostgreSQL запущен
2. Проверьте правильность хоста и порта (обычно `localhost:5432`)
3. Проверьте правильность username и password
4. Проверьте файрвол - порт 5432 должен быть открыт

### Забыли мастер-пароль
Если вы забыли мастер-пароль pgAdmin 4, вы можете сбросить его:
1. Закройте pgAdmin 4
2. Удалите файл `pgadmin4.db` в папке конфигурации:
   - **Windows:** `%APPDATA%\pgAdmin\`
   - **Linux:** `~/.pgadmin/`
   - **Mac:** `~/Library/Application Support/pgAdmin/`
3. Перезапустите pgAdmin 4 и установите новый мастер-пароль

### pgAdmin 4 медленно работает
1. Проверьте размер базы данных
2. Закройте неиспользуемые вкладки
3. Перезапустите pgAdmin 4
4. Обновите pgAdmin 4 до последней версии

---

## 📚 Дополнительные ресурсы

- [Официальная документация pgAdmin 4](https://www.pgadmin.org/docs/)
- [Документация PostgreSQL](https://www.postgresql.org/docs/)
- [SQL Tutorial](https://www.postgresql.org/docs/current/tutorial.html)

---

## 💡 Полезные сочетания клавиш

- `F5` - Выполнить запрос
- `Ctrl+Space` - Автодополнение
- `Shift+Alt+F` - Форматировать SQL
- `Ctrl+/` - Закомментировать/раскомментировать строку
- `Ctrl+Shift+K` - Удалить строку
- `Alt+Up/Down` - Переместить строку вверх/вниз

---

Удачной работы с базой данных! 🚀

