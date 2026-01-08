// src/components/RegisterModal.jsx
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import './RegisterModal.css';
import { authAPI } from '../services/api';
import { useDebounce } from '../utils/useDebounce';
import GoogleLoginButton from './GoogleLoginButton';

const USERNAME_REGEX = /^[a-zA-Z0-9_А-Яа-яЁё]+$/;

const RegisterModal = ({ isOpen, onClose, onSwitchToLogin, onRegisterSuccess }) => {
  const [step, setStep] = useState(1); // 1: регистрация, 2: подтверждение
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [verificationData, setVerificationData] = useState({ userId: null, email: '' });
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState({});
  const [acceptedAgreement, setAcceptedAgreement] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [usernameStatus, setUsernameStatus] = useState('idle');
  const [resendCooldown, setResendCooldown] = useState(0);
  
  const debouncedUsername = useDebounce(formData.username, 500);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      // Сброс состояния при закрытии
      setStep(1);
      setCode('');
      setVerificationData({ userId: null, email: '' });
      setResendCooldown(0);
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Таймер для кулдауна
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => {
        setResendCooldown(prev => prev - 1);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const validateUsername = (username) => {
    if (!username) return 'Никнейм обязателен';
    if (username.length < 3) return 'Никнейм должен содержать минимум 3 символа';
    if (username.length > 20) return 'Никнейм не должен превышать 20 символов';
    if (!USERNAME_REGEX.test(username)) return 'Никнейм может содержать только буквы, цифры и символ "_"';
    return '';
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return 'Email обязателен';
    if (!emailRegex.test(email)) return 'Неверный формат email';
    return '';
  };

  const validatePassword = (password) => {
    if (!password) return 'Пароль обязателен';
    if (password.length < 8) return 'Пароль должен быть не менее 8 символов';
    if (!/\d/.test(password)) return 'Пароль должен содержать минимум 1 цифру';
    if (!/[a-zA-Z]/.test(password)) return 'Пароль должен содержать минимум 1 букву';
    return '';
  };

  const getPasswordStrength = (password) => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/\d/.test(password)) strength += 1;
    if (/[a-zA-Z]/.test(password)) strength += 1;
    return strength;
  };

  const validateConfirmPassword = (password, confirmPassword) => {
    if (!confirmPassword) return 'Подтвердите пароль';
    if (password !== confirmPassword) return 'Пароли не совпадают';
    return '';
  };

  // Проверка доступности никнейма
  useEffect(() => {
    const checkUsername = async () => {
      if (!debouncedUsername || debouncedUsername.length < 3) {
        setUsernameStatus('idle');
        return;
      }

      if (!USERNAME_REGEX.test(debouncedUsername)) {
        setUsernameStatus('idle');
        return;
      }

      setUsernameStatus('checking');
      try {
        const response = await authAPI.checkUsername(debouncedUsername);
        if (response.available) {
          setUsernameStatus('available');
          setErrors(prev => {
            if (prev.username === 'Этот никнейм уже занят') {
              return { ...prev, username: '' };
            }
            return prev;
          });
        } else {
          setUsernameStatus('taken');
          setErrors(prev => ({ ...prev, username: 'Этот никнейм уже занят' }));
        }
      } catch (error) {
        console.error('Error checking username:', error);
        setUsernameStatus('idle');
      }
    };

    checkUsername();
  }, [debouncedUsername]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'username') {
      setUsernameStatus('idle');
      if (errors.username) {
        setErrors(prev => ({ ...prev, username: '' }));
      }
    }
    
    if (errors[name]) {
      let error = '';
      if (name === 'username') {
        error = validateUsername(value);
      } else if (name === 'email') {
        error = validateEmail(value);
      } else if (name === 'password') {
        error = validatePassword(value);
      } else if (name === 'confirmPassword') {
        error = validateConfirmPassword(formData.password, value);
      }
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    let error = '';
    
    if (name === 'username') {
      error = validateUsername(value);
    } else if (name === 'email') {
      error = validateEmail(value);
    } else if (name === 'password') {
      error = validatePassword(value);
    } else if (name === 'confirmPassword') {
      error = validateConfirmPassword(formData.password, value);
    }
    
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  // Шаг 1: Регистрация
  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitError('');
    
    const usernameError = validateUsername(formData.username);
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);
    const confirmPasswordError = validateConfirmPassword(formData.password, formData.confirmPassword);
    
    setErrors({
      username: usernameError,
      email: emailError,
      password: passwordError,
      confirmPassword: confirmPasswordError
    });

    if (usernameStatus === 'taken') {
      setErrors(prev => ({ ...prev, username: 'Этот никнейм уже занят' }));
      return;
    }

    if (usernameStatus === 'checking') {
      setErrors(prev => ({ ...prev, username: 'Дождитесь окончания проверки никнейма' }));
      return;
    }

    if (!usernameError && !emailError && !passwordError && !confirmPasswordError && acceptedAgreement) {
      setIsLoading(true);
      try {
        const response = await authAPI.register(formData.username, formData.email, formData.password);
        
        if (response.success && response.requiresVerification) {
          setVerificationData({
            userId: response.userId,
            email: response.email
          });
          setStep(2);
          setResendCooldown(60);
        } else {
          setSubmitError('Неожиданный ответ от сервера');
        }
      } catch (error) {
        setSubmitError(error.message || 'Ошибка при регистрации');
      } finally {
        setIsLoading(false);
      }
    } else if (!acceptedAgreement) {
      setErrors(prev => ({ ...prev, agreement: 'Необходимо принять пользовательское соглашение' }));
    }
  };

  // Шаг 2: Подтверждение кода
  const handleVerify = async () => {
    if (!code.trim() || code.length !== 6) {
      setSubmitError('Введите 6-значный код');
      return;
    }

    setIsLoading(true);
    setSubmitError('');

    try {
      const response = await authAPI.verifyEmail(verificationData.userId, code);
      
      if (response.success) {
        if (onRegisterSuccess) {
          onRegisterSuccess(response.user);
        }
        onClose();
        // Сброс формы
        setFormData({ username: '', email: '', password: '', confirmPassword: '' });
        setCode('');
        setStep(1);
        setVerificationData({ userId: null, email: '' });
        setUsernameStatus('idle');
        setErrors({});
        
        // Показываем уведомление
        window.dispatchEvent(new CustomEvent('showNotification', {
          detail: {
            message: 'Регистрация успешна! Добро пожаловать!',
            type: 'success'
          }
        }));
        // redirect
        window.location.reload();
      }
    } catch (error) {
      setSubmitError(error.message || 'Ошибка подтверждения');
    } finally {
      setIsLoading(false);
    }
  };

  // Повторная отправка кода
  const handleResendCode = async () => {
    if (resendCooldown > 0) return;

    setIsLoading(true);
    setSubmitError('');

    try {
      const response = await authAPI.resendVerificationCode(
        verificationData.userId,
        verificationData.email
      );
      
      if (response.success) {
        window.dispatchEvent(new CustomEvent('showNotification', {
          detail: {
            message: 'Новый код отправлен на email',
            type: 'success'
          }
        }));
        setResendCooldown(60);
      }
    } catch (error) {
      setSubmitError(error.message || 'Ошибка отправки кода');
      
      if (error.response?.data?.cooldown) {
        setResendCooldown(error.response.data.cooldown);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  const modalContent = (
    <div 
      className="modal-overlay" 
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-modal-title"
    >
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button 
          className="close-button" 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
          type="button"
          aria-label="Закрыть модальное окно"
        >
          ×
        </button>
        
        {step === 1 ? (
          <>
            <h2 id="register-modal-title">Регистрация</h2>
            
            <form onSubmit={handleRegister} className="register-form">
              {/* Username */}
              <div className="form-group">
                <label>Никнейм</label>
                <div className="username-input-wrapper">
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`${errors.username ? 'error' : ''} ${usernameStatus === 'available' ? 'success' : ''}`}
                    placeholder="Введите никнейм"
                    disabled={isLoading}
                  />
                  <div className="username-status">
                    {usernameStatus === 'checking' && (
                      <span className="status-checking">⏳</span>
                    )}
                    {usernameStatus === 'available' && (
                      <span className="status-available">✓</span>
                    )}
                    {usernameStatus === 'taken' && (
                      <span className="status-taken">✗</span>
                    )}
                  </div>
                </div>
                {errors.username && <span className="error-text">{errors.username}</span>}
                {usernameStatus === 'available' && !errors.username && (
                  <span className="success-text">Никнейм доступен</span>
                )}
              </div>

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
                  disabled={isLoading}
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
                
                {formData.password && (
                  <div className="password-strength">
                    <div className="strength-bars">
                      {[1, 2, 3].map((index) => (
                        <div
                          key={index}
                          className={`strength-bar ${
                            getPasswordStrength(formData.password) >= index ? 'active' : ''
                          } ${
                            getPasswordStrength(formData.password) === 3 ? 'strong' : 
                            getPasswordStrength(formData.password) === 2 ? 'medium' : 'weak'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="strength-text">
                      {getPasswordStrength(formData.password) === 3 ? 'Сильный пароль' : 
                       getPasswordStrength(formData.password) === 2 ? 'Средний пароль' : 
                       'Слабый пароль'}
                    </span>
                  </div>
                )}
                
                {errors.password && <span className="error-text">{errors.password}</span>}
              </div>

              {/* Confirm Password */}
              <div className="form-group">
                <label>Подтвердите пароль</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={errors.confirmPassword ? 'error' : ''}
                  placeholder="Повторите пароль"
                />
                {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
              </div>

              {/* User Agreement Checkbox */}
              <div className="agreement-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={acceptedAgreement}
                    onChange={(e) => setAcceptedAgreement(e.target.checked)}
                  />
                  <span className="checkmark"></span>
                  <span className="agreement-text">
                    Я ознакомлен и принимаю{' '}
                    <Link to="/user-agreement" target="_blank" className="agreement-link">
                      пользовательское соглашение
                    </Link>
                  </span>
                </label>
                {errors.agreement && <span className="error-text">{errors.agreement}</span>}
              </div>

              {submitError && <div className="error-message">{submitError}</div>}

              <button 
                type="submit" 
                className="submit-button" 
                disabled={isLoading || !formData.username || usernameStatus === 'taken' || usernameStatus === 'checking'}
              >
                {isLoading ? 'Отправка кода...' : 'Зарегистрироваться'}
              </button>

              <div className="auth-divider">
                <span>или</span>
              </div>

              <GoogleLoginButton 
                onSuccess={(data) => {
                  if (onRegisterSuccess && data.user) {
                    onRegisterSuccess(data.user);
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

              <div className="switch-auth">
                <span>Уже есть аккаунт? </span>
                <button type="button" className="switch-link" onClick={onSwitchToLogin}>
                  Войдите
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="verification-step">
            <h2>Подтверждение email</h2>
            
            <p className="verification-info">
              Мы отправили 6-значный код на адрес{' '}
              <strong>{verificationData.email}</strong>
            </p>
            
            <div className="code-input-container">
              <input
                type="text"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                disabled={isLoading}
                className="code-input"
              />
            </div>
            
            {submitError && <div className="error-message">{submitError}</div>}
            
            <div className="verification-actions">
              <button 
                onClick={handleVerify}
                disabled={isLoading || code.length !== 6}
                className="verify-button"
              >
                {isLoading ? 'Проверка...' : 'Подтвердить'}
              </button>
              
              <button
                onClick={handleResendCode}
                disabled={isLoading || resendCooldown > 0}
                className="resend-button"
              >
                {resendCooldown > 0 
                  ? `Отправить повторно (${resendCooldown}с)`
                  : 'Отправить код повторно'
                }
              </button>
              
              <button
                onClick={() => {
                  setStep(1);
                  setSubmitError('');
                  setCode('');
                }}
                disabled={isLoading}
                className="back-button"
              >
                Назад к регистрации
              </button>
            </div>
            
            <div className="verification-help">
              <p>Не получили код?</p>
              <ul>
                <li>Проверьте папку "Спам"</li>
                <li>Убедитесь, что email указан верно</li>
                <li>Попробуйте отправить код повторно через минуту</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body);
  }
  
  return modalContent;
};

export default RegisterModal;
