import { useTranslation } from '../../context/LanguageContext';
import './ShiftTemplateCard.css';

function ShiftTemplateCard({ template, selected, onSelect }) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      className={`shift-template-card shift-template-card--${template.color} ${
        selected ? 'shift-template-card--selected' : ''
      }`}
      onClick={() => onSelect?.(template)}
    >
      <div className="shift-template-card__icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </div>
      <h4 className="shift-template-card__name">{template.name}</h4>
      <p className="shift-template-card__time">{template.time}</p>
      {selected && <span className="shift-template-card__check">{t('shift.selected')}</span>}
    </button>
  );
}

export default ShiftTemplateCard;
