// src/hooks/useRouletteAnimation.js
import { useCallback, useEffect, useRef, useState } from 'react';

const ITEM_WIDTH = 140;
const VIEWPORT_WIDTH = 800;
const PHASE1_DURATION = 4000;
const PHASE2_DURATION = 2000;
const BASE_SPEED = 1500; // px per second during fast phase

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const useRouletteAnimation = (targetItem, items, duration = 8000) => {
  const [position, setPosition] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentItem, setCurrentItem] = useState(targetItem || null);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);

  const calculateFinalPosition = useCallback(
    (item) => {
      if (!item || !items?.length) {
        return 0;
      }
      const itemIndex = items.findIndex((i) => i.id === item.id);
      if (itemIndex === -1) {
        return 0;
      }

      // Берем центральный блок, чтобы элемент оказался по центру экрана
      const extendedIndex = items.length + itemIndex;
      return (
        extendedIndex * ITEM_WIDTH - VIEWPORT_WIDTH / 2 + ITEM_WIDTH / 2
      );
    },
    [items],
  );

  const calculateFastPhasePosition = useCallback((progress) => {
    return progress * BASE_SPEED * (PHASE1_DURATION / 1000);
  }, []);

  const calculateSlowPhasePosition = useCallback(
    (progress, item) => {
      const startPos = calculateFastPhasePosition(1);
      const endPos = calculateFinalPosition(item);
      return startPos + (endPos - startPos) * progress;
    },
    [calculateFastPhasePosition, calculateFinalPosition],
  );

  const stopAnimation = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    animationRef.current = null;
  }, []);

  const startAnimation = useCallback(
    (wonItem) => {
      if (!wonItem || !items?.length) {
        return;
      }
      stopAnimation();
      setIsAnimating(true);
      setCurrentItem(wonItem);
      startTimeRef.current = performance.now();

      const animate = () => {
        const currentTime = performance.now() - startTimeRef.current;

        if (currentTime >= duration) {
          setPosition(calculateFinalPosition(wonItem));
          setIsAnimating(false);
          stopAnimation();
          return;
        }

        if (currentTime < PHASE1_DURATION) {
          const progress = currentTime / PHASE1_DURATION;
          setPosition(calculateFastPhasePosition(progress));
        } else {
          const phase2Time = currentTime - PHASE1_DURATION;
          const progress = Math.min(phase2Time / PHASE2_DURATION, 1);
          const eased = easeOutCubic(progress);
          setPosition(calculateSlowPhasePosition(eased, wonItem));
        }

        animationRef.current = requestAnimationFrame(animate);
      };

      animationRef.current = requestAnimationFrame(animate);
    },
    [
      calculateFastPhasePosition,
      calculateFinalPosition,
      calculateSlowPhasePosition,
      duration,
      items?.length,
      stopAnimation,
    ],
  );

  const skipAnimation = useCallback(() => {
    stopAnimation();
    const item = currentItem || targetItem;
    setPosition(calculateFinalPosition(item));
    setIsAnimating(false);
  }, [calculateFinalPosition, currentItem, stopAnimation, targetItem]);

  useEffect(() => {
    return () => {
      stopAnimation();
    };
  }, [stopAnimation]);

  return {
    position,
    isAnimating,
    currentItem,
    startAnimation,
    skipAnimation,
  };
};

export default useRouletteAnimation;

