import React from 'react';
import { useTheme } from '../context/ThemeContext';
import './ThemeToggle.css';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="theme-toggle">
      <span className="theme-label">
        {theme === 'dark' ? 'Темная тема' : 'Светлая тема'}
      </span>
      <button 
        className={`theme-switch ${theme}`}
        onClick={toggleTheme}
        aria-label={`Переключить на ${theme === 'dark' ? 'светлую' : 'темную'} тему`}
      >
        <div className="theme-switch-handle"></div>
      </button>
    </div>
  );
};

export default ThemeToggle;


