import { useTranslation } from '../../context/LanguageContext';
import './ShiftLegend.css';

const LEGEND_ITEMS = [
  { key: 'morning', labelKey: 'enum.shift.morning' },
  { key: 'evening', labelKey: 'enum.shift.evening' },
  { key: 'night', labelKey: 'enum.shift.night' },
  { key: 'general', labelKey: 'enum.shift.general' },
  { key: 'leave', labelKey: 'shift.category.leave' },
  { key: 'holiday', labelKey: 'enum.shift.holiday' },
  { key: 'off', labelKey: 'enum.shift.weeklyOff' },
  { key: 'conflict', labelKey: 'shift.conflict' },
  { key: 'overtime', labelKey: 'shift.category.overtime' },
];

function ShiftLegend({ activeFilter, onFilterToggle }) {
  const { t } = useTranslation();

  return (
    <div className="shift-legend">
      <h4 className="shift-legend__title">{t('shift.legendTitle')}</h4>
      <ul className="shift-legend__list">
        {LEGEND_ITEMS.map((item) => (
          <li key={item.key} className="shift-legend__item">
            <button
              type="button"
              className={`shift-legend__button ${activeFilter === item.key ? 'shift-legend__button--active' : ''}`}
              onClick={() => onFilterToggle?.(item.key)}
            >
              <span className={`shift-legend__swatch shift-legend__swatch--${item.key}`} aria-hidden="true" />
              <span className="shift-legend__label">{t(item.labelKey)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ShiftLegend;
