import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import './SuccessPage.css';

const SUCCESS_TYPE_KEYS = {
  'profile-saved': {
    titleKey: 'settings.success.profileSaved',
    messageKey: 'settings.success.profileSavedMsg',
  },
  'settings-published': {
    titleKey: 'settings.success.published',
    messageKey: 'settings.success.publishedMsg',
  },
  'configuration-updated': {
    titleKey: 'settings.success.configUpdated',
    messageKey: 'settings.success.configUpdatedMsg',
  },
  'policy-draft-saved': {
    titleKey: 'settings.success.draftSaved',
    messageKey: 'settings.success.draftSavedMsg',
  },
  'security-saved': {
    titleKey: 'settings.success.securitySaved',
    messageKey: 'settings.success.securitySavedMsg',
  },
  'teams-connected': {
    titleKey: 'settings.success.teamsConnected',
    messageKey: 'settings.success.teamsConnectedMsg',
  },
};

function SuccessPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || 'configuration-updated';
  const content = SUCCESS_TYPE_KEYS[type] || SUCCESS_TYPE_KEYS['configuration-updated'];

  return (
    <div className="success-page">
      <div className="success-page__card">
        <div className="success-page__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
        </div>
        <h1 className="success-page__title">{t(content.titleKey)}</h1>
        <p className="success-page__message">{t(content.messageKey)}</p>
        <div className="success-page__actions">
          <button type="button" className="success-page__btn success-page__btn--primary" onClick={() => navigate(ROUTES.DASHBOARD_ADMIN)}>
            {t('settings.success.returnDashboard')}
          </button>
          <Link to={ROUTES.SETTINGS_PROFILE} className="success-page__btn success-page__btn--secondary">
            {t('settings.success.backToSettings')}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default SuccessPage;
