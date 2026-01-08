// src/components/UserMenuDropdown.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './UserMenuDropdown.css';
import { getAvatarUrl } from '../utils/avatarUtils';
import CoinIcon from './CoinIcon';

const UserMenuDropdown = ({ user, balance, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Закрытие меню при клике вне его
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Закрытие меню при нажатии ESC
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleMenuItemClick = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  const handleLogout = () => {
    onLogout();
    setIsOpen(false);
  };

  // Проверяем наличие user и username перед использованием
  if (!user || !user.username) {
    return null; // Не рендерим компонент, если нет данных пользователя
  }

  // Используем утилиту для формирования URL аватарки с очисткой кеша
  const avatarSrc = getAvatarUrl(user.avatar, true);

  return (
    <div className="user-menu" ref={menuRef}>
      <div 
        className="user-avatar" 
        onClick={toggleMenu}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleMenu();
          }
        }}
        aria-label="Меню пользователя"
        aria-expanded={isOpen}
      >
        <img src={avatarSrc} alt={user.username} />
      </div>
      
      {isOpen && (
        <div className="dropdown-menu">
          <div className="dropdown-header">
            <div className="user-info">
              <div className="user-name">{user.username}</div>
              <div className="user-email">{user.email}</div>
            </div>
          </div>
          
          <div className="dropdown-divider"></div>
          
          <div className="menu-items">
            <MenuItem
              icon="👤"
              label="Мой профиль"
              onClick={() => handleMenuItemClick(`/user/${user.username}`)}
            />
            
            <MenuItem
              icon="🎒"
              label="Инвентарь"
              onClick={() => handleMenuItemClick(`/user/${user.username}/inventory`)}
            />
            
            <MenuItem
              icon="💰"
              label="Кошелёк"
              onClick={() => handleMenuItemClick('/wallet')}
              rightContent={
                <span className="balance-value">
                  {balance.toFixed(2)} 
                  <CoinIcon size={16} />
                </span>
              }
            />
            
            <MenuItem
              icon="⚙️"
              label="Настройки"
              onClick={() => handleMenuItemClick('/settings')}
            />
          </div>
          
          <div className="dropdown-divider"></div>
          
          <div className="menu-items">
            <MenuItem
              icon="🚪"
              label="Выход"
              onClick={handleLogout}
              className="logout-item"
            />
          </div>
        </div>
      )}
    </div>
  );
};

const MenuItem = ({ icon, label, onClick, rightContent, className = '' }) => {
  return (
    <div 
      className={`menu-item ${className}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <span className="menu-icon">{icon}</span>
      <span className="menu-label">{label}</span>
      {rightContent && (
        <span className="menu-right">{rightContent}</span>
      )}
    </div>
  );
};

export default UserMenuDropdown;



