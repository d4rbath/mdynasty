import { useState, useEffect } from 'react';

/**
 * Хук для дебаунса значения
 * @param {*} value - Значение для дебаунса
 * @param {number} delay - Задержка в миллисекундах
 * @returns {*} Дебаунсированное значение
 */
export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}






















