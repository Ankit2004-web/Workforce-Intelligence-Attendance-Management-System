import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { validateRequired } from '../../utils/validation';
import {
  saveRememberedUsername,
  getRememberedUsername,
  clearRememberedUsername,
  PORTAL_ACCOUNTS,
} from '../../services/mockAuth';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/LanguageContext';
import { fetchSsoConfig, startGoogleSignIn, startMicrosoftSignIn } from '../../services/authService';
import { LANGUAGE_OPTIONS } from '../../services/mockSettingsData';
import { ROUTES } from '../../routes/routeConfig';
import { prefetchRoute, prefetchDashboardRoutes } from '../../routes/routePrefetch';
import LoginPageBackground from './LoginPageBackground';
import { AppLogo } from '../../components/AppLogo/AppLogo';
import MicrosoftLogo from '../../components/MicrosoftLogo/MicrosoftLogo';
import GoogleLogo from '../../components/GoogleLogo/GoogleLogo';
import './LoginPage.css';

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function RoleLoginPage({ portalRole, titleKey, subtitleKey }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const account = PORTAL_ACCOUNTS[portalRole];
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSsoLoading, setIsSsoLoading] = useState(false);
  const [ssoProvider, setSsoProvider] = useState(null);

  useEffect(() => {
    const remembered = getRememberedUsername();
    if (remembered) {
      setUsername(remembered);
      setRememberMe(true);
    }
  }, []);

  const validateForm = () => {
    const nextErrors = {
      username: validateRequired(username, 'validation.fieldRequired', t, t('auth.username')),
      password: validateRequired(password, 'validation.passwordRequired', t),
    };
    setErrors(nextErrors);
    return !nextErrors.username && !nextErrors.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validateForm()) return;

    setIsLoading(true);
    prefetchDashboardRoutes();
    try {
      const { dashboard } = await login(username, password, { requiredRoleCode: portalRole });
      if (rememberMe) {
        saveRememberedUsername(username.trim());
      } else {
        clearRememberedUsername();
      }
      prefetchRoute(dashboard);
      navigate(dashboard, { replace: true });
      return;
    } catch (err) {
      setFormError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSsoLogin = async (provider) => {
    setFormError('');
    if (provider === 'google') {
      setSsoProvider('google');
      setIsSsoLoading(true);
      try {
        const config = await fetchSsoConfig(true);
        if (!config?.googleEnabled || !config.googleClientId || !config.googleRedirectUri) {
          setFormError(t('auth.googleNotConfigured'));
          setIsSsoLoading(false);
          setSsoProvider(null);
          return;
        }
        setFormError(t('auth.googleRedirectPending'));
        await startGoogleSignIn(config);
      } catch (err) {
        setFormError(err.message || t('auth.googleNotConfigured'));
        setIsSsoLoading(false);
        setSsoProvider(null);
      }
      return;
    }

    setSsoProvider('microsoft');
    setIsSsoLoading(true);
    try {
      const config = await fetchSsoConfig(true);
      if (!config?.microsoftEnabled || !config.microsoftClientId || !config.microsoftRedirectUri) {
        setFormError(t('auth.ssoNotConfigured'));
        setIsSsoLoading(false);
        setSsoProvider(null);
        return;
      }
      setFormError(t('auth.ssoRedirectPending'));
      await startMicrosoftSignIn(config);
    } catch (err) {
      setFormError(err.message || t('auth.ssoNotConfigured'));
      setIsSsoLoading(false);
      setSsoProvider(null);
    }
  };

  const handleLanguageChange = (event) => {
    const nextLanguage = event.target.value;
    if (nextLanguage && nextLanguage !== language) {
      setLanguage(nextLanguage);
    }
  };

  return (
    <div className="login-page login-page--portal">
      <LoginPageBackground />

      <header className="login-page__topbar">
        <div className="login-page__topbar-left">
          <span className="login-page__logo-mark login-page__logo-mark--topbar">
            <AppLogo size="sm" className="login-page__logo-mark-image" />
          </span>
          <span className="login-page__portal-label">{t(titleKey)}</span>
        </div>
        <div className="login-page__topbar-right">
          <div className="login-page__language">
            <GlobeIcon />
            <select
              value={language}
              onChange={handleLanguageChange}
              className="login-page__language-select"
              aria-label="Language"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="login-page__main">
        <div className="login-page__card">
          <div className="login-page__card-logo">
            <span className="login-page__logo-mark login-page__logo-mark--card">
              <AppLogo size="lg" className="login-page__logo-mark-image" />
            </span>
          </div>

          <div className="login-page__card-header">
            <h1 className="login-page__title">{t(titleKey)}</h1>
            <p className="login-page__subtitle">{t(subtitleKey)}</p>
          </div>

          {formError && (
            <div className="login-page__alert" role="alert">
              <span>{formError}</span>
            </div>
          )}

          <form className="login-page__form" onSubmit={handleSubmit} noValidate>
            <div className="login-page__field">
              <label htmlFor="portal-username" className="login-page__label">
                {t('auth.username')}
              </label>
              <input
                id="portal-username"
                type="text"
                className={`login-page__input login-page__input--plain ${errors.username ? 'login-page__input--error' : ''}`}
                placeholder={account.username}
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errors.username) setErrors((prev) => ({ ...prev, username: '' }));
                }}
              />
              {errors.username && <span className="login-page__error">{errors.username}</span>}
            </div>

            <div className="login-page__field">
              <label htmlFor="portal-password" className="login-page__label">
                {t('login.passwordLabel')}
              </label>
              <div className="login-page__input-wrap">
                <input
                  id="portal-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`login-page__input login-page__input--plain login-page__input--password ${errors.password ? 'login-page__input--error' : ''}`}
                  placeholder={t('login.passwordPlaceholder')}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                />
                <button
                  type="button"
                  className="login-page__toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
              {errors.password && <span className="login-page__error">{errors.password}</span>}
            </div>

            <div className="login-page__options">
              <label className="login-page__checkbox">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="login-page__checkbox-box" />
                <span>{t('auth.rememberMe')}</span>
              </label>
              <Link to={ROUTES.FORGOT_PASSWORD} className="login-page__link">
                {t('auth.forgotPassword')}
              </Link>
            </div>

            <button
              type="submit"
              className="login-page__submit"
              disabled={isLoading || isSsoLoading}
            >
              {isLoading ? <span className="login-page__spinner" aria-hidden="true" /> : t('auth.signInButton')}
            </button>
          </form>

          <div className="login-page__divider">
            <span>{t('login.dividerOr')}</span>
          </div>

          <div className="login-page__sso-group">
            <button
              type="button"
              className="login-page__sso"
              onClick={() => handleSsoLogin('microsoft')}
              disabled={isLoading || isSsoLoading}
            >
              {isSsoLoading && ssoProvider === 'microsoft' ? (
                <span className="login-page__spinner login-page__spinner--dark" aria-hidden="true" />
              ) : (
                <>
                  <MicrosoftLogo />
                  <span>{t('auth.signInMicrosoft')}</span>
                </>
              )}
            </button>
            <button
              type="button"
              className="login-page__sso"
              onClick={() => handleSsoLogin('google')}
              disabled={isLoading || isSsoLoading}
            >
              {isSsoLoading && ssoProvider === 'google' ? (
                <span className="login-page__spinner login-page__spinner--dark" aria-hidden="true" />
              ) : (
                <>
                  <GoogleLogo />
                  <span>{t('auth.signInGoogle')}</span>
                </>
              )}
            </button>
          </div>

          <p className="login-page__demo-hint login-page__demo-hint--visible">
            {t('auth.demo')} <strong>{account.username}</strong> /{' '}
            <strong>{account.password}</strong>
          </p>
        </div>
      </main>

      <Link to={ROUTES.LOGIN} className="login-page__back-link">
        {t('auth.backToSignIn')}
      </Link>

      <footer className="login-page__footer">
        <p className="login-page__footer-text">
          <span>&copy; 2026 {t('app.name')}. {t('login.footerRights')}</span>
        </p>
      </footer>
    </div>
  );
}

export default RoleLoginPage;
