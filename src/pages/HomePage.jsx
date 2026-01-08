import { useState, useCallback, useEffect } from 'react';
import './HomePage.css';
import { casesAPI } from '../services/api';
import CoinIcon from '../components/CoinIcon';

const Category = ({ title, lots, onOpenLot, isLoading, isExpanded, onToggle }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Функция для получения корректного пути к изображению
  const getImagePath = (imagePath) => {
    if (!imagePath) return '/media/Cases/silentCase.png';
    
    // Убираем начальный слэш если есть и добавляем /media/
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    
    // Если путь уже содержит media, используем как есть
    if (cleanPath.startsWith('media/')) {
      return `/${cleanPath}`;
    }
    
    // Иначе добавляем media/
    return `/media/${cleanPath}`;
  };

  if (!isExpanded) {
    return (
      <section className="category category--collapsed">
        <div className="category__header" onClick={onToggle}>
          <h2 className="category__title">{title}</h2>
          <div className="category__toggle">
            <svg
              className="category__toggle-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <path fill="#fff" fillOpacity=".8" d="M4.905 8.83c-.44.439-.44 1.151 0 1.59l6.3 6.3c.439.44 1.151.44 1.59 0l6.3-6.3a1.125 1.125 0 0 0-1.59-1.59L12 14.334 6.496 8.829a1.125 1.125 0 0 0-1.591 0Z" />
            </svg>
            <span className="category__toggle-text">Показать</span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="category category--expanded">
      <div className="category__header" onClick={onToggle}>
        <h2 className="category__title">{title}</h2>
        <div className="category__toggle">
          <svg
            className="category__toggle-icon expanded"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
          >
            <path fill="#fff" fillOpacity=".8" d="M4.905 8.83c-.44.439-.44 1.151 0 1.59l6.3 6.3c.439.44 1.151.44 1.59 0l6.3-6.3a1.125 1.125 0 0 0-1.59-1.59L12 14.334 6.496 8.829a1.125 1.125 0 0 0-1.591 0Z" />
          </svg>
          <span className="category__toggle-text">Скрыть</span>
        </div>
      </div>
      <div className="category__divider" />

      <div className="lots-grid">
        {lots.map((lot, index) => (
          <div
            key={`${lot.id}-${index}`}
            className={`lot-card${hoveredIndex === index ? ' hovered' : ''}`}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            onClick={() => !isLoading && onOpenLot(lot)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (!isLoading && (e.key === 'Enter' || e.key === ' ')) onOpenLot(lot);
            }}
            style={{ opacity: isLoading ? 0.6 : 1, cursor: isLoading ? 'wait' : 'pointer' }}
          >
            <div className="lot-card__image-wrap">
              <img 
                src={getImagePath(lot.image)} 
                alt={lot.name} 
                className="lot-card__image"
                onError={(e) => {
                  e.target.src = '/media/Cases/silentCase.png';
                }}
              />
            </div>
            <div className="lot-card__meta">
              <div className="lot-card__name">{lot.name}</div>
              <div className="lot-card__price">
                <span className="price-badge">
                  <span className="price-badge__text">{lot.price}</span>
                  <span className="price-badge__coin" aria-hidden="true">
                    <CoinIcon />
                  </span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const HomePage = () => {
  const [cases, setCases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openingCaseId, setOpeningCaseId] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({
    runes: true,
    basic: true
  });

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await casesAPI.getAll();
      setCases(response.cases || []);
    } catch (err) {
      console.error('Error loading cases:', err);
      if (err.message && err.message.includes('подключиться к серверу')) {
        setError('Не удалось подключиться к серверу. Убедитесь, что сервер запущен на http://localhost:3001');
      } else {
        setError(err.message || 'Ошибка при загрузке кейсов');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenLot = useCallback(async (lot) => {
    if (!lot.id) {
      alert(`Кейс: ${lot.name} - информация недоступна`);
      return;
    }

    // Перенаправляем на страницу кейса
    window.location.href = `/case/${lot.id}`;
  }, []);

  // Правильная фильтрация категорий
  const runeCases = cases.filter(c => 
    c.name.toLowerCase().includes('рун')
  );
  const basicCases = cases.filter(c => 
    !c.name.toLowerCase().includes('рун')
  );

  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  if (isLoading) {
    return (
      <div className="homepage">
        <div className="loading-state">
          Загрузка кейсов...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="homepage">
        <div className="error-state">
          <h3>Ошибка загрузки</h3>
          <p>{error}</p>
          <button onClick={loadCases}>
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="homepage">
      {runeCases.length > 0 && (
        <Category 
          title="Кейсы рун" 
          lots={runeCases.map(c => ({
            id: c.id,
            name: c.name,
            price: c.price.toString(),
            image: c.image,
            type: 'case',
          }))} 
          onOpenLot={handleOpenLot}
          isLoading={openingCaseId !== null}
          isExpanded={expandedCategories.runes}
          onToggle={() => toggleCategory('runes')}
        />
      )}
      
      {basicCases.length > 0 && (
        <Category 
          title="Базовые кейсы" 
          lots={basicCases.map(c => ({
            id: c.id,
            name: c.name,
            price: c.price.toString(),
            image: c.image,
            type: 'case',
          }))} 
          onOpenLot={handleOpenLot}
          isLoading={openingCaseId !== null}
          isExpanded={expandedCategories.basic}
          onToggle={() => toggleCategory('basic')}
        />
      )}
      
      {cases.length === 0 && (
        <div className="empty-state">
          Кейсы не найдены
        </div>
      )}
    </div>
  );
};

export default HomePage;