import { useTranslation } from '../../context/LanguageContext';
import './AppLogo.css';

export const APP_LOGO_SRC = '/logo.webp';

export function AppLogo({ size = 'md', className = '' }) {
  const { t } = useTranslation();
  return (
    <img
      src={APP_LOGO_SRC}
      alt={t('app.logoAlt')}
      className={`app-logo app-logo--${size} ${className}`.trim()}
    />
  );
}

export function AuthLogo() {
  const { t } = useTranslation();
  return (
    <div className="auth-logo">
      <AppLogo size="auth" className="auth-logo__icon" />
      <div className="auth-logo__text">
        <span className="auth-logo__title">{t('app.name')}</span>
        <span className="auth-logo__subtitle">{t('app.subtitle')}</span>
      </div>
    </div>
  );
}

export default AppLogo;
