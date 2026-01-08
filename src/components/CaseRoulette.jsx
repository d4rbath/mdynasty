// src/components/CaseRoulette.jsx
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useRouletteAnimation from '../hooks/useRouletteAnimation';
import { casesAPI } from '../services/api';
import './CaseRoulette.css';

const RARITY_LABELS = {
  COMMON: 'Common',
  RARE: 'Rare',
  EPIC: 'Epic',
  LEGENDARY: 'Legendary',
};

const FALLBACK_IMAGE = '/media/user.png';

const normalizeRarity = (rarity) => {
  if (!rarity) return 'Common';
  const upper = rarity.toUpperCase();
  return RARITY_LABELS[upper] || rarity;
};

const getImagePath = (imagePath) => {
  if (!imagePath) return FALLBACK_IMAGE;
  if (imagePath.startsWith('http')) return imagePath;
  if (imagePath.startsWith('/')) return imagePath;
  return `/${imagePath}`;
};

const ITEM_WIDTH = 120;

const CaseRoulette = ({ caseData, userBalance = 0, onCaseOpened }) => {
  const [isOpening, setIsOpening] = useState(false);
  const [wonItem, setWonItem] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const pendingBalanceRef = useRef(null);

  const numericBalance = Number(userBalance || 0);
  const formattedBalance = numericBalance.toFixed(2);
  const items = useMemo(() => caseData?.items || [], [caseData?.items]);

  const { position, isAnimating, startAnimation, skipAnimation } =
    useRouletteAnimation(wonItem, items);

  const extendedItems = useMemo(() => {
    if (!items.length) return [];
    return [...items, ...items, ...items];
  }, [items]);
  const trackWidth = extendedItems.length * ITEM_WIDTH;
  const displayPosition =
    trackWidth > 0
      ? ((position % trackWidth) + trackWidth) % trackWidth
      : 0;

  const resetState = () => {
    setWonItem(null);
    setShowResult(false);
    setErrorMessage(null);
  };

  const finalizeOpening = useCallback(() => {
    if (!wonItem) {
      return;
    }
    setShowResult(true);
    setIsOpening(false);

    if (pendingBalanceRef.current !== null) {
      window.dispatchEvent(
        new CustomEvent('balanceUpdated', {
          detail: { newBalance: pendingBalanceRef.current },
        }),
      );
      onCaseOpened?.({
        item: wonItem,
        newBalance: pendingBalanceRef.current,
      });
    } else {
      window.dispatchEvent(new CustomEvent('balanceUpdated'));
      onCaseOpened?.({ item: wonItem });
    }

    window.dispatchEvent(new CustomEvent('inventoryUpdated'));
    pendingBalanceRef.current = null;
  }, [onCaseOpened, wonItem]);

  useEffect(() => {
    if (!isAnimating && isOpening && wonItem && !showResult) {
      finalizeOpening();
    }
  }, [finalizeOpening, isAnimating, isOpening, showResult, wonItem]);

  const handleOpenCase = async () => {
    if (isOpening || !caseData) return;
    if (!items.length) {
      setErrorMessage('В кейсе пока нет предметов.');
      return;
    }
    if (userBalance < caseData.price) {
      setErrorMessage('Недостаточно средств для открытия кейса.');
      return;
    }

    setIsOpening(true);
    setShowResult(false);
    setErrorMessage(null);
    pendingBalanceRef.current = null;

    try {
      const result = await casesAPI.open(caseData.id);
      setWonItem(result.item);
      pendingBalanceRef.current =
        typeof result.newBalance === 'number' ? result.newBalance : null;
      startAnimation(result.item);
    } catch (error) {
      console.error('Ошибка открытия кейса:', error);
      setIsOpening(false);
      setErrorMessage(error.message || 'Ошибка открытия кейса');
      window.dispatchEvent(new CustomEvent('balanceUpdated'));
    }
  };

  const handleSkipAnimation = () => {
    if (!isAnimating) return;
    skipAnimation();
    finalizeOpening();
  };

  const handleOpenAgain = () => {
    resetState();
    setIsOpening(false);
  };

  const handleCloseModal = () => {
    setShowResult(false);
  };

  if (!caseData) {
    return null;
  }

  const canRenderRoulette = extendedItems.length > 0;

  const isOpenDisabled = numericBalance < caseData.price || !items.length;

  return (
    <div className="case-roulette">
      <div className="roulette-header">
        <div>
          <h1>{caseData.name}</h1>
          <p className="case-price">Цена: {caseData.price} ₽</p>
        </div>
        <div className="balance-info">
          Баланс: <span>{formattedBalance} ₽</span>
        </div>
      </div>

      {canRenderRoulette ? (
        <div className="roulette-container">
          <div className="roulette-center-indicator" />
          <div
            className="roulette-track"
            style={{
              width: `${trackWidth}px`,
              transform: `translate3d(-${displayPosition}px, 0, 0)`,
            }}
          >
            {extendedItems.map((item, index) => {
              const rarity = normalizeRarity(item.rarity);
              const isWon =
                showResult && wonItem && wonItem.id === item.id && rarity;

              return (
                <div
                  key={`${item.id}-${index}`}
                  className={`roulette-item ${
                    isWon ? 'won-item' : ''
                  } rarity-${rarity.toLowerCase()}`}
                  data-rarity={rarity}
                >
                  <img
                    src={getImagePath(item.image)}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="roulette-empty">
          <p>В этом кейсе пока нет предметов, загляните позже.</p>
        </div>
      )}

      <div className="controls">
        {!isOpening && !isAnimating && !showResult && (
          <button
            className="primary-action"
            onClick={handleOpenCase}
            disabled={isOpenDisabled}
          >
            Открыть за {caseData.price} ₽
          </button>
        )}

        {isAnimating && (
          <button className="secondary-action" onClick={handleSkipAnimation}>
            Пропустить анимацию
          </button>
        )}

        {showResult && (
          <button className="primary-action ghost" onClick={handleOpenAgain}>
            Открыть еще раз
          </button>
        )}
      </div>

      {errorMessage && (
        <div className="case-error-banner">{errorMessage}</div>
      )}

      <div className="case-items-grid">
        <h2>Содержимое кейса</h2>
        {items.length ? (
          <div className="items-grid">
            {items.map((item) => {
              const rarity = normalizeRarity(item.rarity);
              return (
                <div
                  key={item.id}
                  className={`item-card rarity-${rarity.toLowerCase()}`}
                  data-rarity={rarity}
                >
                  <div className="item-card-thumb">
                    <img
                      src={getImagePath(item.image)}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                  </div>
                  <div className="item-card-info">
                    <span className="item-card-name">{item.name}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="case-items-empty">
            Здесь появятся предметы, как только кейс будет заполнен.
          </div>
        )}
      </div>

      {showResult && wonItem && (
        <div className="result-modal">
          <div className="result-content">
            <h2>Поздравляем!</h2>
            <div
              className={`won-item-display rarity-${normalizeRarity(
                wonItem.rarity,
              ).toLowerCase()}`}
            >
              <img
                src={getImagePath(wonItem.image)}
                alt={wonItem.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
              <h3>{wonItem.name}</h3>
              <span className="rarity">
                {normalizeRarity(wonItem.rarity)}
              </span>
            </div>
            <div className="result-actions">
              <button className="secondary-action" onClick={handleCloseModal}>
                Закрыть
              </button>
              <button className="primary-action" onClick={handleOpenAgain}>
                Открыть еще раз
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseRoulette;

