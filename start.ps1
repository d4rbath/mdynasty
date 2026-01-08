# Скрипт для запуска проекта MDynasty
# Запускает бэкенд и фронтенд одновременно

Write-Host "🚀 Запуск проекта MDynasty..." -ForegroundColor Green
Write-Host ""

# Проверка наличия Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js не найден! Установите Node.js и попробуйте снова." -ForegroundColor Red
    exit 1
}

# Проверка наличия PostgreSQL
Write-Host "📊 Проверка PostgreSQL..." -ForegroundColor Yellow
try {
    $pgTest = & psql -U postgres -c "SELECT 1;" 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "⚠️  PostgreSQL может быть не запущен. Убедитесь, что PostgreSQL запущен." -ForegroundColor Yellow
    } else {
        Write-Host "✅ PostgreSQL доступен" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Не удалось проверить PostgreSQL. Убедитесь, что PostgreSQL установлен и запущен." -ForegroundColor Yellow
}

Write-Host ""

# Функция для запуска бэкенда
function Start-Backend {
    Write-Host "🔧 Запуск бэкенда (порт 3001)..." -ForegroundColor Cyan
    Set-Location server
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"
    Set-Location ..
    Start-Sleep -Seconds 2
}

# Функция для запуска фронтенда
function Start-Frontend {
    Write-Host "🎨 Запуск фронтенда (порт 5173)..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"
    Start-Sleep -Seconds 2
}

# Запуск бэкенда и фронтенда
Start-Backend
Start-Frontend

Write-Host ""
Write-Host "✅ Проект запущен!" -ForegroundColor Green
Write-Host ""
Write-Host "📍 Бэкенд: http://localhost:3001" -ForegroundColor Yellow
Write-Host "📍 Фронтенд: http://localhost:5173" -ForegroundColor Yellow
Write-Host ""
Write-Host "💡 Для остановки закройте окна PowerShell с бэкендом и фронтендом" -ForegroundColor Gray
Write-Host ""

# Ожидание нажатия клавиши для выхода
Write-Host "Нажмите любую клавишу для выхода..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")


