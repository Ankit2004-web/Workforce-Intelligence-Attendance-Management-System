import { useTranslation } from '../../context/LanguageContext';
import './EmployeeLinkNotice.css';

function EmployeeLinkNotice() {
  const { t } = useTranslation();

  return (
    <div className="employee-link-notice" role="status">
      <div className="employee-link-notice__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <div>
        <h3 className="employee-link-notice__title">{t('employeeLink.title')}</h3>
        <p className="employee-link-notice__message">{t('employeeLink.message')}</p>
      </div>
    </div>
  );
}

export default EmployeeLinkNotice;
