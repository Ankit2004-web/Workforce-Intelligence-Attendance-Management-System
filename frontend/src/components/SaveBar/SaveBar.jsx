import { useTranslation } from '../../context/LanguageContext';
import './SaveBar.css';

function SaveBar({ visible, onSave, onReset, saveLabel, resetLabel, saving = false }) {
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <div className="save-bar" role="region" aria-label="Save actions">
      <div className="save-bar__inner">
        <span className="save-bar__hint">{t('common.unsavedChanges')}</span>
        <div className="save-bar__actions">
          <button type="button" className="save-bar__btn save-bar__btn--secondary" onClick={onReset} disabled={saving}>
            {resetLabel ?? t('common.reset')}
          </button>
          <button type="button" className="save-bar__btn save-bar__btn--primary" onClick={onSave} disabled={saving}>
            {saving ? t('common.saving') : (saveLabel ?? t('common.saveChanges'))}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SaveBar;
