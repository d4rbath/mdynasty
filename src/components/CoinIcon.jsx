// src/components/CoinIcon.jsx
import './CoinIcon.css';

const CoinIcon = ({ size = 20, className = '' }) => (
  <span className={`coin-icon-wrapper ${className}`} style={{ width: size, height: size }}>
    <svg 
      viewBox="0 0 300 300" 
      xmlns="http://www.w3.org/2000/svg" 
      aria-hidden="true"
      className="coin-icon-svg"
    >
      <circle cx="150" cy="150" r="145" fill="#ffeb3b" stroke="#bc7002" strokeWidth="5" />
      <circle cx="150" cy="150" r="120" fill="#fff176" stroke="#bc7002" strokeWidth="2" />
      <text 
        x="150" 
        y="185" 
        textAnchor="middle" 
        style={{ 
          fontFamily: 'Georgia, serif', 
          fontSize: 84, 
          fill: '#bc7002', 
          stroke: '#bc7002', 
          strokeWidth: 1.5 
        }}
      >
        MDY
      </text>
    </svg>
  </span>
);

export default CoinIcon;



