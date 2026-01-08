// src/pages/WalletPage.jsx
import { useState, useEffect } from 'react';
import { userAPI, promoAPI } from '../services/api.js';
import CoinIcon from '../components/CoinIcon';
import './WalletPage.css';

const WalletPage = () => {
  const [balance, setBalance] = useState(0);
  const [promoCode, setPromoCode] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

  // Загружаем баланс и транзакции
  useEffect(() => {
    fetchBalance();
    fetchTransactions();
    
    // Обновляем транзакции при обновлении баланса
    const handleBalanceUpdated = () => {
      fetchBalance();
      fetchTransactions();
    };
    
    window.addEventListener('balanceUpdated', handleBalanceUpdated);
    return () => {
      window.removeEventListener('balanceUpdated', handleBalanceUpdated);
    };
  }, []);

  const fetchBalance = async () => {
    try {
      const data = await userAPI.getBalance();
      setBalance(data.balance);
    } catch (error) {
      console.error('Ошибка загрузки баланса:', error);
    }
  };

  const fetchTransactions = async () => {
    setIsLoadingTransactions(true);
    try {
      const data = await userAPI.getTransactions(100, 0);
      // Фильтруем транзакции типа CASE_PURCHASE (они объединены с CASE_OPENING)
      const filteredTransactions = (data.transactions || []).filter(
        (transaction) => transaction.type !== 'CASE_PURCHASE'
      );
      setTransactions(filteredTransactions);
    } catch (error) {
      console.error('Ошибка загрузки транзакций:', error);
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  const handleActivatePromo = async (e) => {
    e.preventDefault();
    if (!promoCode.trim()) return;

    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const result = await promoAPI.activatePromoCode(promoCode.toUpperCase());
      
      setSuccessMessage(`Промокод успешно активирован! Начислено ${result.coinsAdded} коинов.`);
      setBalance(result.newBalance);
      setPromoCode('');
      
      // Обновляем историю транзакций
      fetchTransactions();
      
    } catch (err) {
      setError(err.message || 'Ошибка активации промокода');
    } finally {
      setIsLoading(false);
    }
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'DEPOSIT':
        return '💰';
      case 'WITHDRAW':
        return '💸';
      case 'CASE_OPENING':
        return '🎁';
      case 'ITEM_SALE':
        return '💵';
      case 'DAILY_BONUS':
        return '🎯';
      default:
        return '📝';
    }
  };

  const getTransactionLabel = (type) => {
    switch (type) {
      case 'DEPOSIT':
        return 'Пополнение';
      case 'WITHDRAW':
        return 'Вывод';
      case 'CASE_OPENING':
        return 'Открытие кейса';
      case 'ITEM_SALE':
        return 'Продажа предмета';
      case 'DAILY_BONUS':
        return 'Ежедневный бонус';
      default:
        return 'Транзакция';
    }
  };

  return (
    <div className="wallet-page">
      <div className="wallet-container">
        {/* Блок с балансом */}
        <div className="balance-section">
          <h1 className="balance-title">Ваш кошелек</h1>
          <div className="balance-display">
            <span className="balance-amount">Баланс:</span>
            <span className="balance-amount">
              {balance} <CoinIcon size={24} />
            </span>
          </div>
        </div>

        {/* Блок с промокодом */}
        <div className="promo-section">
          <h2 className="promo-title">Активация промокода</h2>
          <p className="promo-description">
            Введите промокод, чтобы получить бонусные коины
          </p>
          
          <form onSubmit={handleActivatePromo} className="promo-form">
            <div className="promo-input-group">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Введите промокод"
                className="promo-input"
                disabled={isLoading}
              />
              <button 
                type="submit" 
                className="promo-button"
                disabled={isLoading || !promoCode.trim()}
              >
                {isLoading ? 'Активация...' : 'Активировать'}
              </button>
            </div>
            
            {error && <div className="promo-error">{error}</div>}
            {successMessage && <div className="promo-success">{successMessage}</div>}
          </form>

          {/* Примеры промокодов */}
          <div className="available-promos">
            <h3>Примеры промокодов:</h3>
            <div className="promo-examples">
              <span className="promo-example">BARSU</span>
              <span className="promo-example">HAPPYNEWYEAR2026</span>
              <span className="promo-example">KURSOVAYA</span>
            </div>
          </div>
        </div>

        {/* История транзакций */}
        <div className="promo-history-section">
          <h2 className="history-title">История баланса</h2>
          {isLoadingTransactions ? (
            <p className="empty-history">Загрузка транзакций...</p>
          ) : transactions.length === 0 ? (
            <p className="empty-history">История транзакций пуста</p>
          ) : (
            <div className="history-list">
              {transactions.map((transaction) => {
                const isPositive = transaction.amount > 0;
                const amount = Math.abs(transaction.amount);
                
                return (
                  <div key={transaction.id} className="history-item">
                    <div className="history-icon">
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div className="history-content">
                      <div className="history-description">
                        {transaction.description || getTransactionLabel(transaction.type)}
                      </div>
                      <div className="history-details">
                        <span className={`history-coins ${isPositive ? 'positive' : 'negative'}`}>
                          {isPositive ? '+' : '-'}{amount.toFixed(2)} <CoinIcon size={18} />
                        </span>
                        <span className="history-date">
                          {new Date(transaction.createdAt).toLocaleDateString('ru-RU', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletPage;




