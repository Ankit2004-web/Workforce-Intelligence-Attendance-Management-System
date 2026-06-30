import './FilterPanel.css';
import { useTranslation } from '../../context/LanguageContext';

function FilterPanel({ children, onReset }) {
  const { t } = useTranslation();

  return (
    <div className="filter-panel">
      <div className="filter-panel__header">
        <span className="filter-panel__title">{t('filter.title')}</span>
        {onReset && (
          <button type="button" className="filter-panel__reset" onClick={onReset}>
            {t('filter.reset')}
          </button>
        )}
      </div>
      <div className="filter-panel__body">{children}</div>
    </div>
  );
}

export default FilterPanel;
