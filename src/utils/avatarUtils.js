// Утилита для формирования URL аватарки с очисткой кеша
export const getAvatarUrl = (avatarPath, forceRefresh = false) => {
  const defaultAvatar = '/media/user.png';
  
  if (!avatarPath) {
    return defaultAvatar;
  }
  
  let url = '';
  
  // Если аватарка начинается с /uploads, это загруженная аватарка с сервера
  if (avatarPath.startsWith('/uploads')) {
    const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    const baseUrl = apiBaseUrl.replace('/api', '');
    url = `${baseUrl}/api${avatarPath}`;
  }
  // Если уже есть /api в пути
  else if (avatarPath.startsWith('/api/uploads')) {
    const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    const baseUrl = apiBaseUrl.replace('/api', '');
    url = `${baseUrl}${avatarPath}`;
  }
  // Дефолтная аватарка или другой путь (например, /media/user.png)
  else {
    url = avatarPath;
  }
  
  // Добавляем параметр для очистки кеша, если требуется
  if (forceRefresh || avatarPath?.startsWith('/uploads') || avatarPath?.startsWith('/api/uploads')) {
    const separator = url.includes('?') ? '&' : '?';
    url = `${url}${separator}_t=${Date.now()}`;
  }
  
  return url;
};






