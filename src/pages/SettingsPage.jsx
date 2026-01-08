// src/pages/SettingsPage.jsx
import React from 'react';
import ThemeToggle from '../components/ThemeToggle';
import './SettingsPage.css';

const SettingsPage = () => {
  return (
    <div className="settings-page">
      <div className="settings-container">
        <div className="settings-header">
          <h1 className="settings-title">Настройки</h1>
          <p className="settings-subtitle">
            Подберите внешний вид, анимации и оповещения под себя. Все изменения применяются моментально.
          </p>
        </div>

        <div className="settings-grid">
          <div className="settings-card">
            <div className="section-head">
              <h2 className="settings-section-title">Внешний вид</h2>
              <span className="section-chip">UI</span>
            </div>

            <div className="settings-row">
              <div>
                <p className="setting-label">Тема интерфейса</p>
                <span className="setting-hint">Меняет фон, градиенты и акценты.</span>
              </div>
              <ThemeToggle />
            </div>

            <label className="settings-row checkbox-row">
              <div>
                <p className="setting-label">Плавные анимации</p>
                <span className="setting-hint">Мягкие переходы и эффекты наведения.</span>
              </div>
              <input type="checkbox" className="settings-checkbox" defaultChecked />
            </label>

            <label className="settings-row checkbox-row">
              <div>
                <p className="setting-label">Градиентные панели</p>
                <span className="setting-hint">Подсветка карточек и панелей.</span>
              </div>
              <input type="checkbox" className="settings-checkbox" />
            </label>
          </div>

          <div className="settings-card theme-preview-card">
            <div className="theme-preview">
              <div className="section-head">
                <h3 className="preview-title">Предпросмотр темы</h3>
                <span className="section-chip soft">Live</span>
              </div>
              <div className="preview-card">
                <div className="preview-header">
                  <span>Заголовок</span>
                  <span className="preview-dot" />
                </div>
                <div className="preview-content">
                  <p>Это пример текста в выбранной теме</p>
                  <button className="preview-button">Кнопка</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="settings-card notifications-card">
          <div className="section-head">
            <h2 className="settings-section-title">Уведомления</h2>
            <span className="section-chip soft">События</span>
          </div>
          <label className="settings-row checkbox-row">
            <div>
              <p className="setting-label">Пуш-уведомления</p>
              <span className="setting-hint">Напоминания об акциях и дропах.</span>
            </div>
            <input type="checkbox" className="settings-checkbox" defaultChecked />
          </label>
          <label className="settings-row checkbox-row">
            <div>
              <p className="setting-label">Письма на почту</p>
              <span className="setting-hint">Подборки, итоги кейсов и новости.</span>
            </div>
            <input type="checkbox" className="settings-checkbox" />
          </label>
          <label className="settings-row checkbox-row">
            <div>
              <p className="setting-label">Системные подсказки</p>
              <span className="setting-hint">Информационные баннеры внутри сайта.</span>
            </div>
            <input type="checkbox" className="settings-checkbox" />
          </label>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;




