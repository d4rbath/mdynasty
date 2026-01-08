// src/components/ItemDetailsModal.jsx
import React from 'react';
import './ItemDetailsModal.css';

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

const ItemDetailsModal = ({ inventoryItem, onClose, onSellItem }) => {
  if (!inventoryItem) return null;

  const { item } = inventoryItem;
  const rarity = item.rarity || 'COMMON';
  const price = item.price ? parseFloat(item.price.toString()) : 0;

  const handleSell = () => {
    if (price > 0) {
      onSellItem(inventoryItem.id, price);
    }
  };

  return (
    <div className="item-details-modal-overlay" onClick={onClose}>
      <div className="item-details-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-modal" onClick={onClose}>×</button>
        
        <div className="item-header">
          <div 
            className="item-image-container"
            style={{ borderColor: RARITY_COLORS[rarity] }}
          >
            <img 
              src={item.image?.startsWith('/') ? item.image : `/${item.image}`} 
              alt={item.name}
              onError={(e) => {
                e.target.src = '/media/user.png';
              }}
            />
          </div>
          <div className="item-info">
            <h2>{item.name}</h2>
            <div 
              className="item-rarity-badge"
              style={{ color: RARITY_COLORS[rarity] }}
            >
              {RARITY_NAMES[rarity]}
            </div>
            {price > 0 ? (
              <div className="item-price-large">
                {price.toFixed(2)} MDY
              </div>
            ) : (
              <div className="item-price-large no-price">
                Не продается
              </div>
            )}
            {inventoryItem.quantity > 1 && (
              <div className="item-quantity">
                Количество: {inventoryItem.quantity}
              </div>
            )}
          </div>
        </div>
        
        {item.description && (
          <div className="item-description">
            <h3>Описание</h3>
            <p>{item.description}</p>
          </div>
        )}
        
        <div className="item-actions">
          {price > 0 ? (
            <button 
              onClick={handleSell}
              className="sell-button"
            >
              Продать за {price.toFixed(2)} MDY
            </button>
          ) : (
            <button 
              className="sell-button disabled"
              disabled
            >
              Предмет нельзя продать
            </button>
          )}
          
          <button onClick={onClose} className="cancel-button">
            Оставить в инвентаре
          </button>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailsModal;


























