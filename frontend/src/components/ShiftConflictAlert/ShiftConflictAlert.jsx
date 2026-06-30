import { useTranslation } from '../../context/LanguageContext';
import './ShiftConflictAlert.css';

const TYPE_CONFIG = {
  overlap: { icon: '⚠', className: 'shift-conflict-alert--warning' },
  rest: { icon: '⏱', className: 'shift-conflict-alert--warning' },
  duplicate: { icon: '↻', className: 'shift-conflict-alert--info' },
  info: { icon: 'ℹ', className: 'shift-conflict-alert--info' },
  error: { icon: '✕', className: 'shift-conflict-alert--error' },
};

function ShiftConflictAlert({ alerts = [], errors = [], onDismiss }) {
  const { t } = useTranslation();
  const allItems = [
    ...errors.map((msg) => ({ type: 'error', message: msg })),
    ...alerts,
  ];

  if (allItems.length === 0) return null;

  return (
    <div className="shift-conflict-alert-list">
      {allItems.map((alert, index) => {
        const config = TYPE_CONFIG[alert.type] || TYPE_CONFIG.info;
        return (
          <div
            key={index}
            className={`shift-conflict-alert ${config.className}`}
            role="alert"
          >
            <span className="shift-conflict-alert__icon">{config.icon}</span>
            <span className="shift-conflict-alert__message">{alert.message || alert}</span>
            {onDismiss && (
              <button
                type="button"
                className="shift-conflict-alert__dismiss"
                onClick={() => onDismiss(index)}
                aria-label={t('shift.dismiss')}
              >
                ×
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default ShiftConflictAlert;
