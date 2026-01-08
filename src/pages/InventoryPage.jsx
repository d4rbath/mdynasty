// src/pages/InventoryPage.jsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './InventoryPage.css';
import { userAPI } from '../services/api';
import ItemDetailsModal from '../components/ItemDetailsModal';
import CoinIcon from '../components/CoinIcon';

const RARITY_COLORS = {
  COMMON: '#B0B0B0',
  RARE: '#0070DD',
  EPIC: '#A335EE',
  LEGENDARY: '#FF8000',
};

const RARITY_NAMES = {
  COMMON: 'Обычный',
  RARE: 'Редкий',
  EPIC: 'Эпический',
  LEGENDARY: 'Легендарный',
};

const InventoryPage = () => {
  const { username } = useParams();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    loadInventory();
    loadBalance();
    
    // Слушаем обновления инвентаря
    const handleInventoryUpdate = () => {
      loadInventory();
      loadBalance();
    };
    
    window.addEventListener('inventoryUpdated', handleInventoryUpdate);
    window.addEventListener('balanceUpdated', handleInventoryUpdate);
    return () => {
      window.removeEventListener('inventoryUpdated', handleInventoryUpdate);
      window.removeEventListener('balanceUpdated', handleInventoryUpdate);
    };
  }, []);

  const loadInventory = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await userAPI.getInventory();
      setInventory(response.inventory || []);
    } catch (err) {
      console.error('Error loading inventory:', err);
      if (err.message.includes('401') || err.message.includes('Токен')) {
        setError('Необходима авторизация');
      } else {
        setError(err.message || 'Ошибка при загрузке инвентаря');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadBalance = async () => {
    try {
      const response = await userAPI.getBalance();
      setBalance(response.balance || 0);
    } catch (err) {
      console.error('Error loading balance:', err);
    }
  };

  const handleSellItem = async (inventoryItemId, price) => {
    try {
      const result = await userAPI.sellItem(inventoryItemId);
      
      // Обновляем баланс
      setBalance(result.newBalance);
      
      // Обновляем инвентарь
      await loadInventory();
      
      // Закрываем модальное окно
      setSelectedItem(null);
      
      // Показываем уведомление об успешной продаже
      const event = new CustomEvent('showNotification', {
        detail: {
          message: `Предмет продан за ${price.toFixed(2)} MDY!`,
          type: 'success'
        }
      });
      window.dispatchEvent(event);
      
      // Обновляем баланс в Header
      window.dispatchEvent(new CustomEvent('balanceUpdated', {
        detail: { newBalance: result.newBalance }
      }));
      
    } catch (error) {
      console.error('Ошибка продажи:', error);
      const event = new CustomEvent('showNotification', {
        detail: {
          message: error.message || 'Ошибка при продаже предмета',
          type: 'error'
        }
      });
      window.dispatchEvent(event);
    }
  };

  const getImagePath = (imagePath) => {
    if (!imagePath) return '/media/user.png';
    if (imagePath.startsWith('/')) return imagePath;
    return `/${imagePath}`;
  };

  if (loading) {
    return (
      <div className="inventory-page">
        <div className="inventory-container">
          <div className="loading">Загрузка инвентаря...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="inventory-page">
        <div className="inventory-container">
          <div className="error">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="inventory-page">
      <div className="inventory-container">
        <div className="inventory-header">
          <h1>Инвентарь{username && ` пользователя: ${username}`}</h1>
          <div className="balance-display">
            Баланс: <span className="balance-amount">
              
              {balance.toFixed(2)} <CoinIcon size={20} />
            </span>
          </div>
        </div>
        
        {inventory.length === 0 ? (
          <div className="empty-inventory">
            <p>Ваш инвентарь пуст</p>
            <p>Откройте кейсы, чтобы получить предметы!</p>
          </div>
        ) : (
          <>
            <div className="inventory-stats">
              <p>Всего предметов: {inventory.length}</p>
              <p>Всего единиц: {inventory.reduce((sum, item) => sum + item.quantity, 0)}</p>
            </div>
            
            <div className="inventory-grid">
              {inventory.map((invItem) => {
                const item = invItem.item;
                const rarity = item.rarity || 'COMMON';
                const price = item.price ? parseFloat(item.price.toString()) : 0;
                
                return (
                  <div
                    key={invItem.id}
                    className="inventory-item-card"
                    style={{
                      borderColor: RARITY_COLORS[rarity],
                    }}
                    onClick={() => setSelectedItem(invItem)}
                  >
                    {price > 0 && (
                      <div className="item-price-badge">
                        {price.toFixed(2)} MDY
                      </div>
                    )}
                    <div 
                      className="inventory-item-image"
                      style={{
                        borderColor: RARITY_COLORS[rarity],
                      }}
                    >
                      <img 
                        src={getImagePath(item.image)} 
                        alt={item.name}
                        onError={(e) => {
                          e.target.src = '/media/user.png';
                        }}
                      />
                      {invItem.quantity > 1 && (
                        <div className="quantity-badge">{invItem.quantity}</div>
                      )}
                    </div>
                    <div className="inventory-item-info">
                      <div className="inventory-item-name">{item.name}</div>
                      <div 
                        className="inventory-item-rarity"
                        style={{ color: RARITY_COLORS[rarity] }}
                      >
                        {RARITY_NAMES[rarity]}
                      </div>
                      {item.description && (
                        <div className="inventory-item-description">
                          {item.description}
                        </div>
                      )}
                      <div className="inventory-item-date">
                        Получен: {new Date(invItem.obtainedAt).toLocaleDateString('ru-RU')}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
      
      {selectedItem && (
        <ItemDetailsModal
          inventoryItem={selectedItem}
          onClose={() => setSelectedItem(null)}
          onSellItem={handleSellItem}
        />
      )}
    </div>
  );
};

export default InventoryPage;
