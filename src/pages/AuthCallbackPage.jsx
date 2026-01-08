// src/pages/AuthCallbackPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '../services/api';
import './AuthCallbackPage.css';

const AuthCallbackPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState('processing'); // processing, success, error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      const params = new URLSearchParams(location.search);
      const token = params.get('token');
      const userId = params.get('userId');
      const error = params.get('error');

      if (error) {
        setStatus('error');
        setErrorMessage(getErrorMessage(error));
        
        // Сообщаем родительскому окну об ошибке
        if (window.opener) {
          window.opener.postMessage({
            type: 'GOOGLE_AUTH_ERROR',
            error: getErrorMessage(error)
          }, window.location.origin);
          
          setTimeout(() => window.close(), 2000);
        } else {
          setTimeout(() => navigate('/'), 3000);
        }
        return;
      }

      if (token && userId) {
        try {
          // Сохраняем токен
          localStorage.setItem('token', token);
          
          // Получаем данные пользователя
          const userResponse = await authAPI.getMe();
          const user = userResponse.user;
          
          setStatus('success');
          
          // Сообщаем родительскому окну об успехе
          if (window.opener) {
            window.opener.postMessage({
              type: 'GOOGLE_AUTH_SUCCESS',
              token,
              userId,
              user
            }, window.location.origin);
            
            setTimeout(() => window.close(), 1000);
          } else {
            // Если нет родительского окна, перенаправляем на главную
            setTimeout(() => {
              window.location.href = '/';
            }, 1500);
          }
        } catch (err) {
          console.error('Error fetching user data:', err);
          setStatus('error');
          setErrorMessage('Ошибка получения данных пользователя');
          
          if (window.opener) {
            window.opener.postMessage({
              type: 'GOOGLE_AUTH_ERROR',
              error: 'Ошибка получения данных пользователя'
            }, window.location.origin);
            setTimeout(() => window.close(), 2000);
          } else {
            setTimeout(() => navigate('/'), 3000);
          }
        }
      } else {
        setStatus('error');
        setErrorMessage('Отсутствуют данные аутентификации');
        
        if (window.opener) {
          window.opener.postMessage({
            type: 'GOOGLE_AUTH_ERROR',
            error: 'Отсутствуют данные аутентификации'
          }, window.location.origin);
          setTimeout(() => window.close(), 2000);
        } else {
          setTimeout(() => navigate('/'), 3000);
        }
      }
    };

    handleCallback();
  }, [location, navigate]);

  const getErrorMessage = (error) => {
    switch (error) {
      case 'auth_failed':
        return 'Ошибка аутентификации через Google';
      case 'callback_failed':
        return 'Ошибка обработки ответа от Google';
      default:
        return 'Произошла неизвестная ошибка';
    }
  };

  return (
    <div className="auth-callback-page">
      <div className="auth-callback-container">
        {status === 'processing' && (
          <>
            <div className="auth-callback-spinner"></div>
            <h2>Завершаем вход через Google...</h2>
            <p>Пожалуйста, подождите</p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="auth-callback-success">✓</div>
            <h2>Вход выполнен успешно!</h2>
            <p>Перенаправление...</p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div className="auth-callback-error">✕</div>
            <h2>Ошибка входа</h2>
            <p>{errorMessage}</p>
            <p className="auth-callback-redirect">Перенаправление на главную страницу...</p>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthCallbackPage;


