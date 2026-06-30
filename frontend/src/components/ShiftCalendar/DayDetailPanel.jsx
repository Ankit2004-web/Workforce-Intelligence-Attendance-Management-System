import { useTranslation } from '../../context/LanguageContext';
import { CATEGORY_LABEL_KEYS } from '../../utils/shiftCalendarUtils';
import { getDaySummary } from '../../utils/shiftCalendarUtils';
import './DayDetailPanel.css';

function DayDetailPanel({
  date,
  entries = [],
  permissions,
  onClose,
  onAssign,
  onEdit,
  onDelete,
  onViewEmployees,
}) {
  const { t } = useTranslation();
  const summary = getDaySummary(entries);

  if (!date) return null;

  const displayDate = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const shiftRows = [
    { key: 'morning', count: summary.morning },
    { key: 'evening', count: summary.evening },
    { key: 'night', count: summary.night },
    { key: 'general', count: summary.general },
  ];

  const leaveCount = summary.leave;
  const weeklyOff = entries.some((e) => e.category === 'off' || String(e.shiftType).includes('Weekly Off'));
  const holiday = entries.find((e) => e.category === 'holiday' || e.holidayName);
  const overtime = summary.aggregated?.find((item) => item.category === 'overtime')?.totalCount ?? 0;

  return (
    <div className="day-detail-panel" role="dialog" aria-labelledby="day-detail-title">
      <div className="day-detail-panel__backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="day-detail-panel__sheet">
        <header className="day-detail-panel__header">
          <div>
            <h3 id="day-detail-title">{t('shift.dayDetail.title')}</h3>
            <p className="day-detail-panel__date">{displayDate}</p>
          </div>
          <button type="button" className="day-detail-panel__close" onClick={onClose} aria-label={t('common.close')}>×</button>
        </header>

        <div className="day-detail-panel__body">
          <section>
            <h4>{t('shift.dayDetail.shifts')}</h4>
            <ul className="day-detail-panel__stats">
              {shiftRows.map((row) => (
                <li key={row.key}>
                  <span>{t(CATEGORY_LABEL_KEYS[row.key])}</span>
                  <strong>{t('shift.assignedCount', { count: row.count })}</strong>
                </li>
              ))}
            </ul>
          </section>

          <section className="day-detail-panel__meta">
            <div><span>{t('shift.category.leave')}</span><strong>{leaveCount}</strong></div>
            <div><span>{t('enum.shift.weeklyOff')}</span><strong>{weeklyOff ? t('common.yes') : t('common.no')}</strong></div>
            <div><span>{t('enum.shift.holiday')}</span><strong>{holiday?.holidayName ?? (summary.holidays ? t('common.yes') : t('common.no'))}</strong></div>
            <div><span>{t('shift.conflict')}</span><strong className={summary.conflicts ? 'day-detail-panel__warn' : ''}>{summary.conflicts}</strong></div>
            <div><span>{t('shift.category.overtime')}</span><strong>{overtime}</strong></div>
          </section>
        </div>

        <footer className="day-detail-panel__actions">
          <button type="button" className="shift-btn shift-btn--secondary" onClick={() => onViewEmployees?.(date, entries)}>
            {t('shift.dayDetail.viewEmployees')}
          </button>
          {permissions.assign && (
            <button type="button" className="shift-btn shift-btn--primary shift-action-btn--assign" onClick={() => onAssign?.(date)}>
              {t('shift.action.assignShift')}
            </button>
          )}
          {permissions.edit && (
            <button type="button" className="shift-btn shift-btn--secondary" onClick={() => onEdit?.(date, entries)}>
              {t('shift.dayDetail.editSchedule')}
            </button>
          )}
          {permissions.delete && (
            <button type="button" className="shift-btn shift-btn--ghost day-detail-panel__delete" onClick={() => onDelete?.(date, entries)}>
              {t('shift.dayDetail.deleteShift')}
            </button>
          )}
          <button type="button" className="shift-btn shift-btn--ghost" onClick={onClose}>
            {t('common.close')}
          </button>
        </footer>
      </aside>
    </div>
  );
}

export default DayDetailPanel;
