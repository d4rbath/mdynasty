// src/pages/CasePage.jsx
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './CasePage.css';
import CaseRoulette from '../components/CaseRoulette';
import { casesAPI, userAPI } from '../services/api';

const CasePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState(null);
  const [userBalance, setUserBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCase();
  }, [id]);

  useEffect(() => {
    loadBalance();

    const handleBalanceUpdated = (event) => {
      if (event.detail?.newBalance !== undefined) {
        setUserBalance(event.detail.newBalance);
      } else {
        loadBalance();
      }
    };

    window.addEventListener('balanceUpdated', handleBalanceUpdated);
    return () => {
      window.removeEventListener('balanceUpdated', handleBalanceUpdated);
    };
  }, []);

  const loadCase = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await casesAPI.getById(id);
      const items = response.case?.items || [];
      const shuffledItems = [...items].sort(() => Math.random() - 0.5);
      setCaseData({ ...response.case, items: shuffledItems });
    } catch (err) {
      console.error('Error loading case:', err);
      setError(err.message || 'Ошибка при загрузке кейса');
    } finally {
      setLoading(false);
    }
  };

  const loadBalance = async () => {
    try {
      const { balance } = await userAPI.getBalance();
      setUserBalance(balance || 0);
    } catch (err) {
      console.warn('Не удалось загрузить баланс:', err);
    }
  };

  const handleCaseOpened = ({ newBalance }) => {
    if (typeof newBalance === 'number') {
      setUserBalance(newBalance);
    } else {
      loadBalance();
    }
  };

  if (loading) {
    return (
      <div className="case-page">
        <div className="case-container">
          <div className="loading">Загрузка кейса...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="case-page">
        <div className="case-container">
          <div className="error">{error}</div>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            Вернуться на главную
          </button>
        </div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="case-page">
        <div className="case-container">
          <div className="error">Кейс не найден</div>
        </div>
      </div>
    );
  }

  return (
    <div className="case-page">
      <div className="case-container">
        <CaseRoulette
          caseData={caseData}
          userBalance={userBalance}
          onCaseOpened={handleCaseOpened}
        />
      </div>
    </div>
  );
};

export default CasePage;

