import { useTranslation } from '../../context/LanguageContext';
import './LeaveBalanceCard.css';

function LeaveBalanceCard({ label, available, used, total, color = 'primary', isTotal }) {
  const { t } = useTranslation();
  const pct = total > 0 ? (available / total) * 100 : 0;

  return (
    <div className={`leave-balance-card leave-balance-card--${color} ${isTotal ? 'leave-balance-card--total' : ''}`}>
      <div className="leave-balance-card__header">
        <span className="leave-balance-card__label">{label}</span>
        {!isTotal && (
          <span className="leave-balance-card__meta">
            {used} / {total} {t('common.days')}
          </span>
        )}
      </div>
      <div className="leave-balance-card__value">{available}</div>
      <span className="leave-balance-card__unit">
        {isTotal ? t('leave.totalAvailable') : t('leave.approval.available')}
      </span>
      {!isTotal && (
        <div className="leave-balance-card__track">
          <div
            className={`leave-balance-card__fill leave-balance-card__fill--${color}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default LeaveBalanceCard;
