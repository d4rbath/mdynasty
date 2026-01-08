// src/components/Header.jsx
import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';
import UserMenuDropdown from './UserMenuDropdown';
import './Header.css';
import logoImage from '../media/mdynasty1.png';
import { authAPI, userAPI } from '../services/api';

const Header = () => {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const loadBalance = async () => {
    try {
      const response = await userAPI.getBalance();
      setBalance(response.balance);
    } catch (error) {
      console.error('Error loading balance:', error);
    }
  };

  const checkAuth = useCallback(async () => {
    try {
      const response = await authAPI.getMe();
      setUser(response.user);
      await loadBalance();
    } catch (error) {
      // Пользователь не авторизован или сервер недоступен
      console.log('[Header] Auth check:', error.message || 'Not authenticated');
      setUser(null);
      // Если это ошибка сети, логируем для отладки
      if (error.message && error.message.includes('подключиться к серверу')) {
        console.warn('[Header] Server might be down:', error.message);
      }
    } finally {
      setIsLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    const handleBalanceUpdate = (event) => {
      if (event.detail?.newBalance !== undefined) {
        setBalance(event.detail.newBalance);
      } else {
        loadBalance();
      }
    };

    const handleUserUpdate = (event) => {
      if (event.detail) {
        setUser(event.detail);
        if (event.detail.balance !== undefined) {
          setBalance(event.detail.balance);
        }
      } else {
        checkAuth();
      }
    };

    window.addEventListener('balanceUpdated', handleBalanceUpdate);
    window.addEventListener('userUpdated', handleUserUpdate);
    return () => {
      window.removeEventListener('balanceUpdated', handleBalanceUpdate);
      window.removeEventListener('userUpdated', handleUserUpdate);
    };
  }, [checkAuth]);

  // Отладочный эффект для отслеживания состояния модального окна регистрации
  useEffect(() => {
    console.log('[Header] isRegisterModalOpen changed to:', isRegisterModalOpen);
  }, [isRegisterModalOpen]);

  const cleanupModalOverlays = () => {
    // Убеждаемся, что все модальные окна закрыты и overlay удалены
    requestAnimationFrame(() => {
      setTimeout(() => {
        const overlays = document.querySelectorAll('.modal-overlay');
        overlays.forEach(overlay => {
          // Удаляем overlay только если он действительно остался в DOM
          // (React должен был удалить его, но иногда он остается)
          if (overlay.parentNode) {
            // Проверяем, что это не активное модальное окно
            const isVisible = window.getComputedStyle(overlay).display !== 'none';
            if (isVisible) {
              overlay.parentNode.removeChild(overlay);
            }
          }
        });
      }, 100);
    });
  };

  const handleLoginSuccess = async (userData) => {
    setUser(userData);
    await loadBalance();
    setIsLoginModalOpen(false);
    cleanupModalOverlays();
    // Редирект на главную страницу с очисткой кеша аватарки
    navigate('/', { replace: true });
    // Принудительно обновляем данные пользователя для обновления аватарки
    window.dispatchEvent(new CustomEvent('userUpdated', { detail: userData }));
  };

  const handleRegisterSuccess = async (userData) => {
    setUser(userData);
    await loadBalance();
    setIsRegisterModalOpen(false);
    cleanupModalOverlays();
    // Редирект на главную страницу с очисткой кеша аватарки
    navigate('/', { replace: true });
    window.dispatchEvent(new CustomEvent('userUpdated', { detail: userData }));
  };

  const handleLogout = () => {
    authAPI.logout();
    setUser(null);
    setBalance(0);
  };

  const handleLogoClick = () => {
    navigate('/');
  };
  
  const isBonusesActive = location.pathname === '/bonuses';

  return (
    <>
      <header className="header">
        <div className="header-content">
          {/* Логотип и навигация слева */}
          <div className="header-left">
            <div className="logo" onClick={handleLogoClick}>
              <img src={logoImage} alt="Logo" width={110} height="auto" />
            </div>
            <Link 
              to="/bonuses" 
              className={`nav-link bonuses-link ${isBonusesActive ? 'active' : ''}`}
            >
              <svg 
                className="bonuses-icon" 
                width="24" 
                height="24" 
                viewBox="0 0 512 512" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path 
                  d="M329.031,179.141c0,23.516-44.781,42.578-100.016,42.578c-55.25,0-100.031-19.063-100.031-42.578
                  c0-23.531,44.781-42.609,100.031-42.609C284.25,136.531,329.031,155.609,329.031,179.141z" 
                  fill="currentColor"
                />
                <path 
                  d="M128.984,469.406c0,23.531,44.781,42.594,100.031,42.594c55.234,0,100.016-19.063,100.016-42.594v-10.563
                  c0-3.25-1.625-6.281-4.359-8.094c-2.703-1.781-6.141-2.094-9.141-0.813c0,0-31.281,19.328-86.516,19.328
                  c-55.25,0-86.547-19.328-86.547-19.328c-2.984-1.281-6.422-0.969-9.141,0.813c-2.719,1.813-4.344,4.844-4.344,8.094V469.406z" 
                  fill="currentColor"
                />
                <path 
                  d="M128.984,397.047c0,23.531,44.781,42.578,100.031,42.578c55.234,0,100.016-19.047,100.016-42.578v-10.578
                  c0-3.25-1.625-6.281-4.359-8.094c-2.703-1.781-6.141-2.094-9.141-0.813c0,0-31.281,19.328-86.516,19.328
                  c-55.25,0-86.547-19.328-86.547-19.328c-2.984-1.281-6.422-0.969-9.141,0.813c-2.719,1.813-4.344,4.844-4.344,8.094V397.047z" 
                  fill="currentColor"
                />
                <path 
                  d="M128.984,324.688c0,23.531,44.781,42.578,100.031,42.578c55.234,0,100.016-19.047,100.016-42.578v-10.594
                  c0-3.25-1.625-6.281-4.359-8.094c-2.703-1.781-6.141-2.094-9.141-0.813c0,0-31.281,19.344-86.516,19.344
                  c-55.25,0-86.547-19.344-86.547-19.344c-2.984-1.281-6.422-0.969-9.141,0.813c-2.719,1.813-4.344,4.844-4.344,8.094V324.688z" 
                  fill="currentColor"
                />
                <path 
                  d="M128.984,252.313c0,23.531,44.781,42.594,100.031,42.594c55.234,0,100.016-19.063,100.016-42.594V241.75
                  c0-3.266-1.625-6.281-4.359-8.094c-2.703-1.781-6.141-2.094-9.141-0.813c0,0-31.281,19.313-86.516,19.313
                  c-55.25,0-86.547-19.313-86.547-19.313c-2.984-1.281-6.422-0.969-9.141,0.813c-2.719,1.813-4.344,4.828-4.344,8.094V252.313z" 
                  fill="currentColor"
                />
                <path 
                  d="M484.625,93.406c0,23.5-44.781,42.563-100.016,42.563c-55.25,0-100.031-19.063-100.031-42.563
                  c0-23.547,44.781-42.594,100.031-42.594C439.844,50.813,484.625,69.859,484.625,93.406z" 
                  fill="currentColor"
                />
                <path 
                  d="M484.594,373.063v10.578c0,23.531-44.781,42.578-99.938,42.578c-12.969,0-25.25-1.031-36.594-2.938V380.5
                  c10.672,1.813,22.875,3.063,36.594,3.063c55.156,0,86.484-19.344,86.484-19.344c2.969-1.344,6.391-0.969,9.156,0.75
                  C482.969,366.781,484.594,369.844,484.594,373.063z" 
                  fill="currentColor"
                />
                <path 
                  d="M484.594,300.75v10.594c0,23.516-44.781,42.563-99.938,42.563c-12.969,0-25.25-1.031-36.594-2.938v-42.875
                  c10.672,1.813,22.875,3.063,36.594,3.063c55.156,0,86.484-19.344,86.484-19.344c2.969-1.234,6.391-0.969,9.156,0.844
                  C482.969,294.469,484.594,297.438,484.594,300.75z" 
                  fill="currentColor"
                />
                <path 
                  d="M484.594,228.375v10.563c0,23.531-44.781,42.594-99.938,42.594c-12.969,0-25.25-1.063-36.594-2.969v-42.875
                  c10.672,1.813,22.875,3.063,36.594,3.063c55.156,0,86.484-19.344,86.484-19.344c2.969-1.234,6.391-0.953,9.156,0.875
                  C482.969,222.063,484.594,225.125,484.594,228.375z" 
                  fill="currentColor"
                />
                <path 
                  d="M484.594,155.969v10.563c0,23.531-44.781,42.578-99.938,42.578c-12.969,0-25.25-1.047-36.594-2.938v-27.063
                  c0-5.906-1.234-11.328-3.609-16.391c11.438,2.188,24.859,3.719,40.203,3.719c47.047,0,76.781-14.094,84.484-18.188
                  c1.344-0.75,2-1.156,2-1.156c2.969-1.328,6.391-0.938,9.156,0.766c1.234,0.859,2.281,1.922,2.953,3.234
                  C484.109,152.531,484.594,154.25,484.594,155.969z" 
                  fill="currentColor"
                />
                <path 
                  d="M227.422,42.594c0,23.516-44.797,42.563-100.031,42.563S27.375,66.109,27.375,42.594
                  C27.375,19.063,72.156,0,127.391,0S227.422,19.063,227.422,42.594z" 
                  fill="currentColor"
                />
                <path 
                  d="M109.906,332v42.781c-46.875-3.531-82.5-20.953-82.5-41.906v-10.578c0-3.234,1.625-6.281,4.297-8.109
                  c2.75-1.797,6.188-2.078,9.141-0.844C40.844,313.344,65.609,328.578,109.906,332z" 
                  fill="currentColor"
                />
                <path 
                  d="M109.906,259.719v42.656c-46.875-3.516-82.5-20.938-82.5-41.906v-10.563c0-3.25,1.625-6.313,4.297-8.094
                  c2.75-1.734,6.188-2.125,9.141-0.781C40.844,241.031,65.609,256.281,109.906,259.719z" 
                  fill="currentColor"
                />
                <path 
                  d="M109.906,187.313v42.766c-46.875-3.531-82.5-20.969-82.5-41.922v-10.563c0-3.25,1.625-6.297,4.297-8.094
                  c2.75-1.828,6.188-2.109,9.141-0.875C40.844,168.625,65.609,183.875,109.906,187.313z" 
                  fill="currentColor"
                />
                <path 
                  d="M227.375,105.188v10.563c0,0.594,0,1.156-0.094,1.719c-47.25,0.406-94.703,14.203-111.172,40.594
                  c-49.922-2.391-88.703-20.406-88.703-42.313v-10.563c0-3.25,1.625-6.281,4.297-8.094c2.75-1.813,6.188-2.094,9.141-0.766
                  c0,0,31.344,19.328,86.594,19.328c55.156,0,86.5-19.328,86.5-19.328c1.625-0.766,3.438-0.953,5.234-0.766
                  c1.344,0.188,2.672,0.766,3.922,1.531c2.281,1.531,3.703,3.906,4.094,6.563C227.375,104.141,227.375,104.703,227.375,105.188z" 
                  fill="currentColor"
                />
                <path 
                  d="M329.031,179.141c0,23.516-44.781,42.578-100.016,42.578c-55.25,0-100.031-19.063-100.031-42.578
                  c0-23.531,44.781-42.609,100.031-42.609C284.25,136.531,329.031,155.609,329.031,179.141z" 
                  fill="currentColor"
                />
              </svg>
              Бонусы
            </Link>
          </div>

          {/* Кнопка входа/информация о пользователе справа */}
          <div className="header-actions">
            {isLoadingUser ? (
              <div style={{ color: 'var(--text-color)' }}>Загрузка...</div>
            ) : user ? (
              <UserMenuDropdown 
                user={user} 
                balance={balance} 
                onLogout={handleLogout}
              />
            ) : (
              <>
                <button 
                  className="login-btn secondary-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('[Header] Register button clicked, opening modal');
                    setIsRegisterModalOpen(true);
                    console.log('[Header] isRegisterModalOpen state set to:', true);
                  }}
                  onMouseDown={() => {
                    console.log('[Header] Register button mousedown event');
                  }}
                  onMouseUp={() => {
                    console.log('[Header] Register button mouseup event');
                  }}
                  type="button"
                  aria-label="Открыть форму регистрации"
                >
                  Регистрация
                </button>
                <button 
                  className="login-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsLoginModalOpen(true);
                  }}
                  type="button"
                >
                  <svg fill="currentColor" viewBox="-7 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg" className="login-key-icon">
                    <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                    <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
                    <g id="SVGRepo_iconCarrier"> 
                      <title>key</title> 
                      <path d="M4.28 20.28c-2.36 0-4.28-1.92-4.28-4.28s1.92-4.28 4.28-4.28c1.48 0 2.88 0.8 3.64 2.040h8c1.24 0 2.28 1 2.28 2.28 0 1.24-1 2.28-2.28 2.28-0.080 0-0.28 0.12-0.44 0.24-0.32 0.2-0.76 0.48-1.36 0.48s-1.040-0.28-1.36-0.48c-0.16-0.12-0.36-0.24-0.44-0.24s-0.28 0.12-0.44 0.24c-0.32 0.2-0.76 0.48-1.36 0.48s-1.040-0.28-1.36-0.48c-0.16-0.12-0.36-0.24-0.44-0.24h-0.8c-0.76 1.2-2.12 1.96-3.64 1.96zM4.28 13.36c-1.44 0-2.64 1.2-2.64 2.64s1.2 2.64 2.64 2.64c1.040 0 1.96-0.6 2.4-1.56 0.12-0.28 0.44-0.48 0.76-0.48h1.28c0.6 0 1.040 0.28 1.36 0.48 0.16 0.12 0.36 0.24 0.44 0.24s0.28-0.12 0.44-0.24c0.32-0.2 0.76-0.48 1.36-0.48s1.040 0.28 1.36 0.48c0.16 0.12 0.36 0.24 0.44 0.24s0.28-0.12 0.44-0.24c0.32-0.2 0.76-0.48 1.36-0.48 0.32 0 0.6-0.28 0.6-0.6s-0.28-0.6-0.6-0.6h-8.48c-0.32 0-0.6-0.2-0.76-0.48-0.4-0.96-1.36-1.56-2.4-1.56zM4.96 16c0 0.486-0.394 0.88-0.88 0.88s-0.88-0.394-0.88-0.88c0-0.486 0.394-0.88 0.88-0.88s0.88 0.394 0.88 0.88z"></path> 
                    </g>
                  </svg>
                  Вход
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Модальные окна */}
      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => {
          setIsLoginModalOpen(false);
          cleanupModalOverlays();
        }}
        onSwitchToRegister={() => {
          setIsLoginModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
        onLoginSuccess={handleLoginSuccess}
      />

      <RegisterModal 
        isOpen={isRegisterModalOpen}
        onClose={() => {
          console.log('[Header] Closing register modal');
          setIsRegisterModalOpen(false);
          cleanupModalOverlays();
        }}
        onSwitchToLogin={() => {
          console.log('[Header] Switching from register to login');
          setIsRegisterModalOpen(false);
          setIsLoginModalOpen(true);
        }}
        onRegisterSuccess={handleRegisterSuccess}
      />
    </>
  );
};

export default Header;