import './AnalyticsCard.css';

const variantClass = {
  primary: 'analytics-card--primary',
  success: 'analytics-card--success',
  warning: 'analytics-card--warning',
  danger: 'analytics-card--danger',
  accent: 'analytics-card--accent',
};

function AnalyticsCard({
  label,
  value,
  change,
  changeType = 'neutral',
  icon,
  variant = 'primary',
  subtitle,
}) {
  return (
    <div className={`analytics-card ${variantClass[variant] || variantClass.primary}`}>
      <div className="analytics-card__top">
        {icon && <div className="analytics-card__icon">{icon}</div>}
        <span className="analytics-card__label">{label}</span>
      </div>
      <div className="analytics-card__value">{value}</div>
      {subtitle && <p className="analytics-card__subtitle">{subtitle}</p>}
      {change && (
        <div className={`analytics-card__change analytics-card__change--${changeType}`}>
          {change}
        </div>
      )}
    </div>
  );
}

export default AnalyticsCard;
