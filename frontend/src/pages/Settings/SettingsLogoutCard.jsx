import { useNavigate } from 'react-router-dom';
import SettingsCard from '../../components/SettingsCard';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { prefetchRoute } from '../../routes/routePrefetch';

function SettingsLogoutCard() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { t } = useTranslation();

  const handleLogout = () => {
    prefetchRoute(ROUTES.LOGIN);
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <SettingsCard
      title={t('settings.signOutTitle')}
      description={t('settings.signOutDesc')}
    >
      <div className="settings-actions-row">
        <button
          type="button"
          className="settings-btn settings-btn--danger"
          onClick={handleLogout}
        >
          {t('settings.logOut')}
        </button>
      </div>
    </SettingsCard>
  );
}

export default SettingsLogoutCard;
