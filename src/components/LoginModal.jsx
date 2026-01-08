// src/components/LoginModal.jsx
import { useState } from 'react';
import './LoginModal.css';
import { authAPI } from '../services/api';
import GoogleLoginButton from './GoogleLoginButton';

const LoginModal = ({ isOpen, onClose, onSwitchToRegister, onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  if (!isOpen) return null;

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return 'Email обязателен';
    if (!emailRegex.test(email)) return 'Неверный формат email';
    return '';
  };

  const validatePassword = (password) => {
    if (!password) return 'Пароль обязателен';
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Валидация в реальном времени
    if (errors[name]) {
      const error = name === 'email' ? validateEmail(value) : validatePassword(value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = name === 'email' ? validateEmail(value) : validatePassword(value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);
    
    setErrors({
      email: emailError,
      password: passwordError
    });

    if (!emailError && !passwordError) {
      setIsLoading(true);
      try {
        const response = await authAPI.login(formData.email, formData.password);
        console.log('Вход выполнен:', response);
        if (onLoginSuccess) {
          onLoginSuccess(response.user);
        }
        onClose();
        // Сброс формы
        setFormData({ email: '', password: '' });
        // redirect
        window.location.reload();
      } catch (error) {
        setSubmitError(error.message || 'Ошибка при входе');
      } finally {
        setIsLoading(false);
      }
    }
  };


  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="close-button" onClick={onClose}>×</button>
        
        <h2>Вход в аккаунт</h2>
        
        <form onSubmit={handleSubmit} className="login-form">
          {/* Email */}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.email ? 'error' : ''}
              placeholder="your@email.com"
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label>Пароль</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.password ? 'error' : ''}
              placeholder="Введите пароль"
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          {/* Error Message */}
          {submitError && <div className="error-message">{submitError}</div>}

          {/* Submit Button */}
          <button type="submit" className="submit-button" disabled={isLoading}>
            {isLoading ? 'Вход...' : 'Войти'}
          </button>

          {/* Divider */}
          <div className="auth-divider">
            <span>или</span>
          </div>

          {/* Google Login */}
          <GoogleLoginButton 
            onSuccess={(data) => {
              if (onLoginSuccess && data.user) {
                onLoginSuccess(data.user);
              }
              onClose();
              // redirect
              window.location.reload();
            }}
            onError={(error) => {
              setSubmitError(error || 'Ошибка входа через Google');
            }}
            disabled={isLoading}
          />

          {/* Switch to Register */}
          <div className="switch-auth">
            <span>Нет аккаунта? </span>
            <button type="button" className="switch-link" onClick={onSwitchToRegister}>
              Зарегистрируйтесь
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;