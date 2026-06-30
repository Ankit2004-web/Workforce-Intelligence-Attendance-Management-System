import './KpiCard.css';

const variantClass = {
  primary: 'kpi-card__icon--primary',
  success: 'kpi-card__icon--success',
  warning: 'kpi-card__icon--warning',
  danger: 'kpi-card__icon--danger',
  accent: 'kpi-card__icon--accent',
};

function KpiCard({ label, value, change, changeType = 'neutral', icon, variant = 'primary', onClick, className = '' }) {
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      className={`kpi-card ${onClick ? 'kpi-card--clickable' : ''} ${className}`.trim()}
      onClick={onClick}
    >
      <div className="kpi-card__header">
        <span className="kpi-card__label">{label}</span>
        {icon && (
          <div className={`kpi-card__icon ${variantClass[variant] || variantClass.primary}`}>
            {icon}
          </div>
        )}
      </div>
      <div className="kpi-card__value">{value}</div>
      {change && (
        <div className={`kpi-card__change kpi-card__change--${changeType}`}>
          {changeType === 'positive' && <span className="kpi-card__trend-icon" aria-hidden="true">↑</span>}
          {changeType === 'negative' && <span className="kpi-card__trend-icon" aria-hidden="true">↓</span>}
          {change}
        </div>
      )}
    </Component>
  );
}

export default KpiCard;
