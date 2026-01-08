#!/bin/bash

# Скрипт для запуска проекта MDynasty
# Запускает бэкенд и фронтенд одновременно

echo "🚀 Запуск проекта MDynasty..."
echo ""

# Проверка наличия Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не найден! Установите Node.js и попробуйте снова."
    exit 1
fi

# Проверка наличия PostgreSQL
echo "📊 Проверка PostgreSQL..."
if command -v psql &> /dev/null; then
    if psql -U postgres -c "SELECT 1;" &> /dev/null; then
        echo "✅ PostgreSQL доступен"
    else
        echo "⚠️  PostgreSQL может быть не запущен. Убедитесь, что PostgreSQL запущен."
    fi
else
    echo "⚠️  PostgreSQL не найден. Убедитесь, что PostgreSQL установлен."
fi

echo ""

# Функция для запуска бэкенда
start_backend() {
    echo "🔧 Запуск бэкенда (порт 3001)..."
    cd server
    npm run dev &
    BACKEND_PID=$!
    cd ..
    sleep 2
}

# Функция для запуска фронтенда
start_frontend() {
    echo "🎨 Запуск фронтенда (порт 5173)..."
    npm run dev &
    FRONTEND_PID=$!
    sleep 2
}

# Обработка сигнала для корректного завершения
cleanup() {
    echo ""
    echo "🛑 Остановка серверов..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Запуск бэкенда и фронтенда
start_backend
start_frontend

echo ""
echo "✅ Проект запущен!"
echo ""
echo "📍 Бэкенд: http://localhost:3001"
echo "📍 Фронтенд: http://localhost:5173"
echo ""
echo "💡 Для остановки нажмите Ctrl+C"
echo ""

# Ожидание завершения
wait


