// src/components/GoogleLoginButton.jsx
import './GoogleLoginButton.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const GoogleLoginButton = ({ onSuccess, onError, disabled = false }) => {
  const handleGoogleLogin = () => {
    // Открываем окно аутентификации Google
    const width = 500;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2.5;
    
    const popup = window.open(
      `${API_URL}/api/auth/google`,
      'Google Auth',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    if (!popup) {
      if (onError) {
        onError('Popup заблокирован браузером. Разрешите всплывающие окна для этого сайта.');
      }
      return;
    }

    // Слушаем сообщения от popup
    const messageHandler = (event) => {
      // Проверяем origin
      if (event.origin !== window.location.origin) return;
      
      if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
        const { token, userId, user } = event.data;
        
        // Сохраняем токен
        localStorage.setItem('token', token);
        
        // Закрываем popup
        if (popup && !popup.closed) popup.close();
        
        // Убираем обработчик
        window.removeEventListener('message', messageHandler);
        
        // Вызываем колбэк успеха
        if (onSuccess) onSuccess({ token, userId, user });
      }
      
      if (event.data.type === 'GOOGLE_AUTH_ERROR') {
        if (popup && !popup.closed) popup.close();
        window.removeEventListener('message', messageHandler);
        if (onError) onError(event.data.error);
      }
    };

    window.addEventListener('message', messageHandler);

    // Проверяем закрытие popup
    const checkPopupClosed = setInterval(() => {
      if (popup.closed) {
        clearInterval(checkPopupClosed);
        window.removeEventListener('message', messageHandler);
      }
    }, 500);

    // Таймаут на случай если пользователь закроет окно без авторизации
    setTimeout(() => {
      clearInterval(checkPopupClosed);
      window.removeEventListener('message', messageHandler);
    }, 300000); // 5 минут
  };

  return (
    <button 
      className="google-login-button"
      onClick={handleGoogleLogin}
      disabled={disabled}
      type="button"
    >
      <div className="google-icon-wrapper">
        <svg className="google-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
      </div>
      <span className="google-button-text">Войти с Google</span>
    </button>
  );
};

export default GoogleLoginButton;


