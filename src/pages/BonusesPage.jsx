// src/pages/BonusesPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { userAPI, authAPI } from '../services/api';
import CoinIcon from '../components/CoinIcon';
import './BonusesPage.css';

const DailyBonusSection = () => {
  const [bonusInfo, setBonusInfo] = useState({
    canClaim: false,
    lastClaimed: null,
    currentStreak: 0,
    nextReset: '',
    nextReward: 0,
  });
  const [countdown, setCountdown] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingInfo, setIsLoadingInfo] = useState(true);
  const [claimResult, setClaimResult] = useState(null);
  const [confetti, setConfetti] = useState([]);
  const [error, setError] = useState('');

  const BONUS_AMOUNTS = {
    1: 100,
    2: 150,
    3: 200,
    4: 250,
    5: 300,
    6: 400,
    7: 500,
  };

  // Загрузить информацию о бонусе
  const fetchBonusInfo = useCallback(async () => {
    setIsLoadingInfo(true);
    setError('');
    try {
      const response = await userAPI.getDailyBonusInfo();
      if (response && typeof response === 'object') {
        setBonusInfo(response);
        setError('');
      } else {
        throw new Error('Неверный формат ответа от сервера');
      }
    } catch (err) {
      // Не показываем ошибку для неавторизованных пользователей
      // Это обрабатывается на уровне родительского компонента
      const errorMessage = err.message || '';
      const status = err.status || 0;
      const isAuthError = status === 401 || 
                         status === 403 ||
                         errorMessage.includes('401') || 
                         errorMessage.includes('403') ||
                         errorMessage.includes('авторизац') ||
                         errorMessage.includes('Токен') ||
                         errorMessage.includes('Unauthorized') ||
                         errorMessage.includes('не предоставлен') ||
                         errorMessage.includes('Недействительный');
      
      if (!isAuthError) {
        console.error('Error fetching bonus info:', err);
        // Показываем более информативное сообщение об ошибке
        if (status === 404) {
          setError('Пользователь не найден. Попробуйте перезайти в систему.');
        } else if (status === 500) {
          setError('Ошибка сервера. Попробуйте позже или обновите страницу.');
        } else if (errorMessage.includes('подключиться к серверу')) {
          setError('Не удалось подключиться к серверу. Проверьте подключение к интернету.');
        } else {
          setError('Не удалось загрузить информацию о бонусе. Попробуйте обновить страницу.');
        }
      }
    } finally {
      setIsLoadingInfo(false);
    }
  }, []);

  // Получить бонус
  const claimDailyBonus = async () => {
    setIsLoading(true);
    setError('');
    setClaimResult(null);
    
    try {
      const response = await userAPI.claimDailyBonus();
      setClaimResult(response);
      
      // Обновить баланс через событие
      window.dispatchEvent(new CustomEvent('balanceUpdated', {
        detail: { newBalance: response.newBalance }
      }));
      
      // Показать анимацию конфетти
      showConfettiAnimation();
      
      // Обновить информацию
      await fetchBonusInfo();
      
      // Скрыть результат через 5 секунд
      setTimeout(() => {
        setClaimResult(null);
      }, 5000);
    } catch (err) {
      console.error('Error claiming bonus:', err);
      setError(err.message || 'Ошибка получения бонуса');
    } finally {
      setIsLoading(false);
    }
  };

  // Анимация конфетти
  const showConfettiAnimation = () => {
    const confettiArray = [];
    for (let i = 0; i < 30; i++) {
      confettiArray.push({
        id: i,
        left: Math.random() * 100 + '%',
        delay: Math.random() * 0.5,
        duration: 0.5 + Math.random() * 0.5,
      });
    }
    setConfetti(confettiArray);
    
    setTimeout(() => {
      setConfetti([]);
    }, 2000);
  };

  // Таймер до сброса
  useEffect(() => {
    if (!isLoadingInfo && !bonusInfo.canClaim && bonusInfo.nextReset) {
      const updateCountdown = () => {
        const timeLeft = new Date(bonusInfo.nextReset) - new Date();
        
        if (timeLeft <= 0) {
          fetchBonusInfo();
          setCountdown('');
        } else {
          const hours = Math.floor(timeLeft / (1000 * 60 * 60));
          const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
          setCountdown(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
        }
      };

      updateCountdown();
      const timer = setInterval(updateCountdown, 1000);
      
      return () => clearInterval(timer);
    } else if (!isLoadingInfo && bonusInfo.canClaim) {
      setCountdown('');
    } else if (isLoadingInfo) {
      setCountdown('');
    }
  }, [bonusInfo.canClaim, bonusInfo.nextReset, isLoadingInfo]);

  // Загрузить информацию при монтировании
  useEffect(() => {
    fetchBonusInfo();
  }, [fetchBonusInfo]);

  // Прогресс недели (7 дней)
  const weekDays = Array.from({ length: 7 }, (_, i) => i + 1);
  const currentDay = bonusInfo.currentStreak;

  return (
    <div className="daily-bonus-section">
      {confetti.length > 0 && (
        <div className="confetti-container">
          {confetti.map((item) => (
            <div
              key={item.id}
              className="bonus-confetti"
              style={{
                left: item.left,
                animationDelay: `${item.delay}s`,
                animationDuration: `${item.duration}s`,
              }}
            />
          ))}
        </div>
      )}

      <h2 className="daily-bonus-title">Ежедневный бонус</h2>

      {!isLoadingInfo && (
        <div className="streak-counter">
          Серия: <span className="streak-number">{bonusInfo.currentStreak}</span> {bonusInfo.currentStreak === 1 ? 'день' : bonusInfo.currentStreak < 5 ? 'дня' : 'дней'} подряд
        </div>
      )}

      <div className="bonus-reward-info">
        <div className="reward-amount">
          {isLoadingInfo ? (
            <>
              <span className="reward-label">Загрузка информации...</span>
            </>
          ) : bonusInfo.canClaim ? (
            <>
              <span className="reward-label">Следующая награда:</span>
              <span className="reward-value">{bonusInfo.nextReward} коинов</span>
              {bonusInfo.currentStreak === 6 && (
                <span className="reward-extra">+ случайный предмет на 7-й день!</span>
              )}
            </>
          ) : (
            <>
              <span className="reward-label">Доступно через:</span>
              <span className="countdown-timer">{countdown || 'Вычисление...'}</span>
            </>
          )}
        </div>
      </div>

      {!isLoadingInfo && (
        <div className="week-progress">
          {weekDays.map((day) => {
            let dayClass = 'day-indicator day-pending';
            if (day <= currentDay) {
              dayClass = 'day-indicator day-claimed';
            }
            if (day === currentDay + 1 && bonusInfo.canClaim) {
              dayClass = 'day-indicator day-current';
            }

            return (
              <div key={day} className={dayClass} title={`День ${day}: ${BONUS_AMOUNTS[day] || 100} коинов${day === 7 ? ' + предмет' : ''}`}>
                {day}
              </div>
            );
          })}
        </div>
      )}

      <div className="bonus-history">
        <h3>Награды по дням</h3>
        <div className="bonus-history-list">
          {weekDays.map((day) => {
            const isCurrentDay = day === bonusInfo.currentStreak + 1 && bonusInfo.canClaim;
            const isCompleted = day <= bonusInfo.currentStreak;
            const isSpecial = day === 7;
            
            return (
              <div 
                key={day} 
                className={`bonus-history-item ${isCurrentDay ? 'current-day' : ''} ${isCompleted ? 'completed' : ''} ${isSpecial ? 'special-day' : ''}`}
              >
                <div className="history-day-header">
                  <div className="day-number">{day}</div>
                  <div className="day-label">День {day}</div>
                </div>
                <div className="history-reward-content">
                  <div className="reward-coins">
                    Бонус: <span className="coin-amount">{BONUS_AMOUNTS[day] || 100}</span>
                    <CoinIcon size={20} className="coin-icon" />
                  </div>
                  {isSpecial && (
                    <div className="reward-extra-item">
                      <span className="item-icon">🎁</span>
                      <span>Случайный предмет</span>
                    </div>
                  )}
                  {isCompleted && (
                    <div className="completed-badge">✓ Получено</div>
                  )}
                  {isCurrentDay && (
                    <div className="current-badge">Следующий</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {error && !isLoadingInfo && (
        <div className="bonus-error">
          {error}
          <button 
            className="retry-button" 
            onClick={fetchBonusInfo}
            disabled={isLoadingInfo}
          >
            Попробовать снова
          </button>
        </div>
      )}

      {claimResult && (
        <div className="bonus-success">
          <div className="success-icon">✓</div>
          <div className="success-message">{claimResult.message}</div>
          {claimResult.bonusItem && (
            <div className="bonus-item-received">
              Получен предмет: <strong>{claimResult.bonusItem.name}</strong>
            </div>
          )}
        </div>
      )}

      <button
        className="claim-button"
        onClick={claimDailyBonus}
        disabled={!bonusInfo.canClaim || isLoading || isLoadingInfo}
      >
        {isLoading ? (
          'Загрузка...'
        ) : isLoadingInfo ? (
          'Загрузка информации...'
        ) : bonusInfo.canClaim ? (
          `Получить ${bonusInfo.nextReward} коинов`
        ) : (
          `Доступно через: ${countdown || 'Вычисление...'}`
        )}
      </button>

      {!isLoadingInfo && bonusInfo.lastClaimed && (
        <div className="last-claimed-info">
          Последний бонус получен: {new Date(bonusInfo.lastClaimed).toLocaleString('ru-RU')}
        </div>
      )}
    </div>
  );
};

const BonusesPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Проверка авторизации
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await authAPI.getMe();
        if (response && response.user) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();

    const handleUserUpdate = () => {
      checkAuth();
    };

    window.addEventListener('userUpdated', handleUserUpdate);
    return () => {
      window.removeEventListener('userUpdated', handleUserUpdate);
    };
  }, []);

  return (
    <div className="bonuses-page">
      <h1>Бонусы и награды</h1>
      
      {/* Секция ежедневного бонуса - показываем только для авторизованных */}
      {!isCheckingAuth && isAuthenticated && <DailyBonusSection />}
      
      {!isCheckingAuth && !isAuthenticated && (
        <div className="auth-required-message">
          <p>Для получения ежедневного бонуса необходимо войти в систему</p>
        </div>
      )}
      
      {/* Секция других бонусов (позже) */}
      <div className="other-bonuses">
        <h2>Другие награды</h2>
        <p>Скоро появятся новые бонусы!</p>
      </div>
    </div>
  );
};

export default BonusesPage;
