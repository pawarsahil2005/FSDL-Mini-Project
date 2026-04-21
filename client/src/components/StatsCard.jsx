import { useEffect, useState } from 'react';

export default function StatsCard({ icon, label, value, color = 'var(--accent-indigo)', gradient }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = parseInt(value) || 0;
    if (target === 0) { setDisplayValue(0); return; }
    let start = 0;
    const duration = 900;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setDisplayValue(target); clearInterval(timer); }
      else setDisplayValue(start);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);

  const defaultGradient = gradient || `linear-gradient(135deg, ${color}22, ${color}11)`;

  return (
    <div className="stat-card glass-card">
      <div className="stat-accent-line" style={{ background: color }} />
      <div className="stat-body">
        <div className="stat-icon-wrap" style={{ background: defaultGradient, color }}>
          {icon}
        </div>
        <div className="stat-info">
          <span className="stat-value">{displayValue}</span>
          <span className="stat-label">{label}</span>
        </div>
      </div>

      <style>{`
        .stat-card {
          padding: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
          cursor: default;
        }
        .stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 30px rgba(79,70,229,0.12), 0 4px 12px rgba(0,0,0,0.06);
        }
        .stat-accent-line {
          height: 3px;
          width: 100%;
          border-radius: 2px 2px 0 0;
        }
        .stat-body {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px 22px;
        }
        .stat-icon-wrap {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }
        .stat-card:hover .stat-icon-wrap {
          transform: scale(1.08) rotate(-3deg);
        }
        .stat-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .stat-value {
          font-size: 1.8rem;
          font-weight: 800;
          line-height: 1;
          color: var(--text-primary);
          font-family: 'Poppins', sans-serif;
          letter-spacing: -0.02em;
        }
        .stat-label {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 500;
          letter-spacing: 0.01em;
        }
      `}</style>
    </div>
  );
}
