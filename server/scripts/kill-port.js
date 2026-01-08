// Скрипт для освобождения порта (для Windows)
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const PORT = process.env.PORT || 3001;

async function killPort(port) {
  try {
    // Windows
    const { stdout } = await execAsync(`netstat -ano | findstr :${port}`);
    const lines = stdout.split('\n').filter(line => line.includes('LISTENING'));
    
    if (lines.length === 0) {
      console.log(`Порт ${port} свободен`);
      return;
    }

    const pids = new Set();
    lines.forEach(line => {
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && !isNaN(pid)) {
        pids.add(pid);
      }
    });

    if (pids.size === 0) {
      console.log(`Не удалось найти процесс на порту ${port}`);
      return;
    }

    console.log(`Найдены процессы на порту ${port}: ${Array.from(pids).join(', ')}`);
    
    for (const pid of pids) {
      try {
        await execAsync(`taskkill /F /PID ${pid}`);
        console.log(`Процесс ${pid} остановлен`);
      } catch (error) {
        console.error(`Не удалось остановить процесс ${pid}:`, error.message);
      }
    }
  } catch (error) {
    if (error.message.includes('findstr')) {
      console.log(`Порт ${port} свободен`);
    } else {
      console.error('Ошибка:', error.message);
    }
  }
}

killPort(PORT);





