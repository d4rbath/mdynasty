// src/pages/ProfilePage.jsx
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ProfilePage.css';
import { userAPI, authAPI } from '../services/api';
import { getAvatarUrl } from '../utils/avatarUtils';

const defaultAvatar = '/media/user.png';

const ProfilePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    username: '',
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    loadProfile();
  }, [username]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getProfile();
      const userData = response.user;
      setUser(userData);
      setFormData({
        username: userData.username || '',
      });
      
      // Устанавливаем предпросмотр аватарки с очисткой кеша
      setAvatarPreview(getAvatarUrl(userData.avatar, true));
    } catch (error) {
      console.error('Error loading profile:', error);
      // Если пользователь не авторизован, перенаправляем на главную
      if (error.message.includes('401') || error.message.includes('Токен') || error.message.includes('403')) {
        navigate('/');
        return;
      }
      // Если пользователь не найден, показываем ошибку
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    setSuccessMessage('');
  };

  const validateUsername = (username) => {
    if (!username || username.trim().length === 0) {
      return 'Никнейм обязателен';
    }
    if (username.length < 3) {
      return 'Никнейм должен содержать минимум 3 символа';
    }
    if (username.length > 20) {
      return 'Никнейм не должен превышать 20 символов';
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return 'Никнейм может содержать только буквы, цифры и подчеркивание';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage('');

    const usernameError = validateUsername(formData.username);
    if (usernameError) {
      setErrors({ username: usernameError });
      return;
    }

    // Проверяем, изменился ли username
    if (formData.username === user.username) {
      setSuccessMessage('Никнейм не изменен');
      return;
    }

    try {
      setSaving(true);
      const response = await userAPI.updateProfile(formData.username.trim());
      setUser(response.user);
      setSuccessMessage(response.message || 'Никнейм успешно обновлен');
      
      // Обновляем данные в Header через перезагрузку данных пользователя
      const meResponse = await authAPI.getMe();
      window.dispatchEvent(new CustomEvent('userUpdated', { detail: meResponse.user }));
      
      // Обновляем URL если нужно
      if (response.user.username !== username) {
        navigate(`/user/${response.user.username}`, { replace: true });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setErrors({ username: error.message || 'Ошибка при обновлении никнейма' });
    } finally {
      setSaving(false);
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;

    // Проверка типа файла
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrors({ avatar: 'Только файлы форматов JPG, PNG и WebP разрешены' });
      return;
    }

    // Проверка размера файла (2MB)
    if (file.size > 2 * 1024 * 1024) {
      setErrors({ avatar: 'Размер файла не должен превышать 2MB' });
      return;
    }

    setSelectedFile(file);
    setErrors({ avatar: '' });

    // Создаем предпросмотр
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleUploadAvatar = async () => {
    if (!selectedFile) {
      setErrors({ avatar: 'Выберите файл для загрузки' });
      return;
    }

    try {
      setUploading(true);
      setErrors({ avatar: '' });
      const response = await userAPI.uploadAvatar(selectedFile);
      setUser(response.user);
      setSelectedFile(null);
      setSuccessMessage(response.message || 'Аватарка успешно загружена');
      window.location.reload();
      // Обновляем предпросмотр с очисткой кеша
      setAvatarPreview(getAvatarUrl(response.user.avatar, true));
      
      // Обновляем данные в Header
      const meResponse = await authAPI.getMe();
      window.dispatchEvent(new CustomEvent('userUpdated', { detail: meResponse.user }));
      
      // Очищаем input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      setErrors({ avatar: error.message || 'Ошибка при загрузке аватарки' });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = () => {
    setSelectedFile(null);
    setAvatarPreview(user?.avatar || defaultAvatar);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <div className="loading">Загрузка...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <div className="error">Пользователь не найден</div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <h1>Мой профиль</h1>

        <div className="profile-content">
          {/* Секция аватарки */}
          <div className="profile-avatar-section">
            <h2>Аватарка</h2>
            <div className="avatar-upload-area">
              <div
                className={`avatar-dropzone ${isDragOver ? 'drag-over' : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="avatar-preview">
                  <img 
                    src={avatarPreview || defaultAvatar} 
                    alt="Avatar" 
                    onError={(e) => {
                      e.target.src = defaultAvatar;
                    }}
                  />
                  <div className="avatar-overlay">
                    <span className="avatar-upload-icon">📷</span>
                    <span className="avatar-upload-text">
                      {selectedFile ? 'Файл выбран' : 'Нажмите или перетащите файл'}
                    </span>
                  </div>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFileInputChange}
                style={{ display: 'none' }}
              />
              <div className="avatar-controls">
                {selectedFile && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleUploadAvatar}
                      disabled={uploading}
                    >
                      {uploading ? 'Загрузка...' : 'Загрузить аватарку'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleRemoveAvatar}
                      disabled={uploading}
                    >
                      Отмена
                    </button>
                  </>
                )}
                {!selectedFile && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Выбрать файл
                  </button>
                )}
              </div>
              {errors.avatar && <div className="error-text">{errors.avatar}</div>}
              <div className="avatar-info">
                <p>Форматы: JPG, PNG, WebP</p>
                <p>Максимальный размер: 2MB</p>
              </div>
            </div>
          </div>

          {/* Секция профиля */}
          <div className="profile-form-section">
            <h2>Информация о профиле</h2>
            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  value={user.email}
                  disabled
                  className="form-input disabled"
                />
                <span className="form-hint">Email нельзя изменить</span>
              </div>

              <div className="form-group">
                <label htmlFor="username">Никнейм</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className={`form-input ${errors.username ? 'error' : ''}`}
                  placeholder="Введите никнейм"
                  disabled={saving}
                />
                {errors.username && <div className="error-text">{errors.username}</div>}
                <span className="form-hint">3-20 символов, только буквы, цифры и подчеркивание</span>
              </div>

              {successMessage && (
                <div className="success-message">{successMessage}</div>
              )}

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving || formData.username === user.username}
                >
                  {saving ? 'Сохранение...' : 'Сохранить изменения'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
