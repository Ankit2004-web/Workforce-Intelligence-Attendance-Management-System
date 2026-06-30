import { useTranslation } from '../../context/LanguageContext';
import './ShiftBadgeDetailModal.css';

function ShiftBadgeDetailModal({
  isOpen,
  badge,
  permissions,
  onClose,
  onEdit,
  onRemove,
}) {
  const { t } = useTranslation();

  if (!isOpen || !badge) return null;

  const employees = badge.employees ?? [];

  return (
    <div className="shift-badge-modal" role="dialog" aria-modal="true" aria-labelledby="shift-badge-title">
      <div className="shift-badge-modal__backdrop" onClick={onClose} aria-hidden="true" />
      <div className="shift-badge-modal__dialog">
        <header className="shift-badge-modal__header">
          <h3 id="shift-badge-title">{badge.shiftType}</h3>
          <button type="button" className="shift-badge-modal__close" onClick={onClose} aria-label={t('common.close')}>×</button>
        </header>

        <div className="shift-badge-modal__body">
          <dl className="shift-badge-modal__meta">
            <div><dt>{t('shift.badge.date')}</dt><dd>{badge.date}</dd></div>
            <div><dt>{t('shift.badge.startTime')}</dt><dd>{employees[0]?.startTime ?? '—'}</dd></div>
            <div><dt>{t('shift.badge.endTime')}</dt><dd>{employees[0]?.endTime ?? '—'}</dd></div>
            <div><dt>{t('shift.modal.department')}</dt><dd>{badge.department ?? '—'}</dd></div>
            <div><dt>{t('shift.modal.team')}</dt><dd>{badge.team ?? '—'}</dd></div>
            <div><dt>{t('shift.badge.status')}</dt><dd>{badge.status === 'draft' ? t('shift.status.draft') : t('shift.status.published')}</dd></div>
          </dl>

          <section>
            <h4>{t('shift.badge.assignedEmployees')}</h4>
            {employees.length === 0 ? (
              <p className="shift-badge-modal__empty">{t('shift.badge.noEmployees')}</p>
            ) : (
              <ul className="shift-badge-modal__employees">
                {employees.map((emp) => (
                  <li key={emp.id ?? `${emp.employeePublicId}-${emp.date}`}>
                    {emp.employeeName} ({emp.employeeCode})
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <footer className="shift-badge-modal__actions">
          {permissions.edit && (
            <button type="button" className="shift-btn shift-btn--primary" onClick={() => onEdit?.(badge)}>
              {t('common.edit')}
            </button>
          )}
          {permissions.edit && (
            <button type="button" className="shift-btn shift-btn--ghost shift-badge-modal__remove" onClick={() => onRemove?.(badge)}>
              {t('shift.badge.remove')}
            </button>
          )}
          <button type="button" className="shift-btn shift-btn--secondary" onClick={onClose}>
            {t('common.close')}
          </button>
        </footer>
      </div>
    </div>
  );
}

export default ShiftBadgeDetailModal;
