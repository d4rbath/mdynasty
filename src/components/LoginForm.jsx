import { useState } from 'react';
import './LoginForm.css';

const LoginForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return 'Email обязателен для заполнения';
    if (!emailRegex.test(email)) return 'Введите корректный email';
    return '';
  };

  const validatePassword = (password) => {
    if (!password) return 'Пароль обязателен для заполнения';
    if (password.length < 8) return 'Пароль должен содержать минимум 8 символов';
    if (!/\d/.test(password)) return 'Пароль должен содержать хотя бы одну цифру';
    if (!/[a-zA-Z]/.test(password)) return 'Пароль должен содержать хотя бы одну букву';
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      const error = name === 'email' 
        ? validateEmail(value)
        : validatePassword(value);
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = name === 'email' 
      ? validateEmail(value)
      : validatePassword(value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  const validateForm = () => {
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);
    
    setErrors({
      email: emailError,
      password: passwordError
    });

    return !emailError && !passwordError;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      // Здесь будет ваша логика авторизации
      console.log('Данные для отправки:', formData);
      
      // Имитация запроса к API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      alert('Успешная авторизация!');
      // Здесь обычно перенаправление на другую страницу
      
    } catch (error) {
      console.error('Ошибка авторизации:', error);
      setErrors(prev => ({
        ...prev,
        submit: 'Ошибка авторизации. Проверьте данные.'
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // Проверка сложности пароля (для индикатора)
  const getPasswordStrength = (password) => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/\d/.test(password)) strength += 1;
    if (/[a-zA-Z]/.test(password)) strength += 1;
    return strength;
  };

  const passwordStrength = getPasswordStrength(formData.password);

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Вход в систему</h2>
        
        {/* Поле email */}
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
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

        {/* Поле пароля */}
        <div className="form-group">
          <label htmlFor="password">Пароль</label>
          <div className="password-input-container">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.password ? 'error' : ''}
              placeholder="Введите пароль"
              disabled={isLoading}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          
          {/* Индикатор сложности пароля */}
          {formData.password && (
            <div className="password-strength">
              <div className="strength-bars">
                {[1, 2, 3].map((index) => (
                  <div
                    key={index}
                    className={`strength-bar ${
                      passwordStrength >= index ? 'active' : ''
                    } ${
                      passwordStrength === 3 ? 'strong' : 
                      passwordStrength === 2 ? 'medium' : 'weak'
                    }`}
                  />
                ))}
              </div>
              <span className="strength-text">
                {passwordStrength === 3 ? 'Сильный пароль' : 
                 passwordStrength === 2 ? 'Средний пароль' : 
                 'Слабый пароль'}
              </span>
            </div>
          )}
          
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>

        {/* Требования к паролю */}
        <div className="password-requirements">
          <h4>Требования к паролю:</h4>
          <ul>
            <li className={formData.password.length >= 8 ? 'met' : ''}>
              ✓ Не менее 8 символов
            </li>
            <li className={/\d/.test(formData.password) ? 'met' : ''}>
              ✓ Содержит цифры
            </li>
            <li className={/[a-zA-Z]/.test(formData.password) ? 'met' : ''}>
              ✓ Содержит буквы
            </li>
          </ul>
        </div>

        {/* Кнопка отправки */}
        <button
          type="submit"
          className={`submit-button ${isLoading ? 'loading' : ''}`}
          disabled={isLoading}
        >
          {isLoading ? 'Вход...' : 'Войти'}
        </button>

        {/* Ошибка отправки формы */}
        {errors.submit && <div className="error-text submit-error">{errors.submit}</div>}
      </form>
    </div>
  );
};

export default LoginForm;