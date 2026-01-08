// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import PopupMenu from './components/PopupMenu';
import HomePage from './pages/HomePage';
import BonusesPage from './pages/BonusesPage';
import UserAgreementPage from './pages/UserAgreementPage';
import ProfilePage from './pages/ProfilePage';
import InventoryPage from './pages/InventoryPage';
import WalletPage from './pages/WalletPage';
import SettingsPage from './pages/SettingsPage';
import CasePage from './pages/CasePage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="App">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/bonuses" element={<BonusesPage />} />
              <Route path="/contracts" element={<HomePage />} />
              <Route path="/upgrades" element={<HomePage />} />
              <Route path="/user-agreement" element={<UserAgreementPage />} />
              <Route path="/user/:username" element={<ProfilePage />} />
              <Route path="/user/:username/inventory" element={<InventoryPage />} />
              <Route path="/wallet" element={<WalletPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/case/:id" element={<CasePage />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
            </Routes>
          </main>
          <PopupMenu />
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;