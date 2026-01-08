import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './PopupMenu.css';

const PopupMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleButtonClick = (path) => {
    navigate(path);
  };

  // Определяем активную кнопку на основе текущего пути
  const isCasesActive = location.pathname === '/';
  const isContractsActive = location.pathname === '/contracts';
  const isUpgradesActive = location.pathname === '/upgrades';

  return (
    <div className="menu-container">
      <div className={`menu-wrapper ${isOpen ? 'open' : 'closed'}`}>
        
        {/* Дуга-триггер */}
        <div className="menu-trigger" onClick={toggleMenu}>
          <svg className="menu-arc" viewBox="0 0 600 60" preserveAspectRatio="none">
            <path d="M0,60 Q300,0 600,60" fill="url(#arcGradient)" />
            <defs>
              <linearGradient id="arcGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#ff2f7a" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#c3073f" stopOpacity="0.95" />
              </linearGradient>
            </defs>
          </svg>
          <span className="arrow">
            {isOpen ? '▼' : '▲'}
          </span>
        </div>

        {/* Контент */}
        <div className="menu-content">
          <div className="menu-buttons">
            <button 
              className={`menu-btn ${isCasesActive ? 'active' : ''}`}
              onClick={() => handleButtonClick('/')}
            >
              Кейсы
            </button>
            {/* <button 
              className={`menu-btn ${isContractsActive ? 'active' : ''}`}
              onClick={() => handleButtonClick('/contracts')}
            >
              Контракты
            </button>
            <button 
              className={`menu-btn ${isUpgradesActive ? 'active' : ''}`}
              onClick={() => handleButtonClick('/upgrades')}
            >
              Апгрейды
            </button> */}
          </div>
        </div>

      </div>
    </div>
  );
};

export default PopupMenu;
