import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { validateRequired } from '../../utils/validation';
import {
  saveRememberedUsername,
  getRememberedUsername,
  clearRememberedUsername,
  LOGIN_DEMO_HINT,
} from '../../services/mockAuth';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/LanguageContext';
import { fetchSsoConfig, startGoogleSignIn, startMicrosoftSignIn } from '../../services/authService';
import { LANGUAGE_OPTIONS } from '../../services/mockSettingsData';
import { ROUTES } from '../../routes/routeConfig';
import { getDashboardRouteForRole } from '../../config/roleAccess';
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

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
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

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function getLoginFaqItems(t) {
  return [
    { id: 'what-is-wfi', question: t('login.faq.whatIsWfi.q'), answer: t('login.faq.whatIsWfi.a') },
    { id: 'how-to-sign-in', question: t('login.faq.signIn.q'), answer: t('login.faq.signIn.a') },
    { id: 'forgot-password', question: t('login.faq.forgotPassword.q'), answer: t('login.faq.forgotPassword.a') },
    { id: 'attendance', question: t('login.faq.attendance.q'), answer: t('login.faq.attendance.a') },
    { id: 'leave', question: t('login.faq.leave.q'), answer: t('login.faq.leave.a') },
    { id: 'approvals', question: t('login.faq.approvals.q'), answer: t('login.faq.approvals.a') },
    { id: 'language', question: t('login.faq.language.q'), answer: t('login.faq.language.a') },
    { id: 'roles', question: t('login.faq.roles.q'), answer: t('login.faq.roles.a') },
    { id: 'support', question: t('login.faq.support.q'), answer: t('login.faq.support.a') },
  ];
}

function getPrivacySections(t) {
  return [
    { title: t('login.privacy.collect.title'), body: t('login.privacy.collect.body') },
    { title: t('login.privacy.use.title'), body: t('login.privacy.use.body') },
    { title: t('login.privacy.security.title'), body: t('login.privacy.security.body') },
    { title: t('login.privacy.rights.title'), body: t('login.privacy.rights.body') },
  ];
}

function getTermsSections(t) {
  return [
    { title: t('login.terms.acceptance.title'), body: t('login.terms.acceptance.body') },
    { title: t('login.terms.account.title'), body: t('login.terms.account.body') },
    { title: t('login.terms.use.title'), body: t('login.terms.use.body') },
    { title: t('login.terms.liability.title'), body: t('login.terms.liability.body') },
  ];
}

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, user } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSsoLoading, setIsSsoLoading] = useState(false);
  const [ssoProvider, setSsoProvider] = useState(null);
  const [faqOpen, setFaqOpen] = useState(false);
  const [legalModal, setLegalModal] = useState(null);
  const [expandedFaqId, setExpandedFaqId] = useState('what-is-wfi');

  const loginFaqItems = useMemo(() => getLoginFaqItems(t), [language, t]);
  const privacySections = useMemo(() => getPrivacySections(t), [language, t]);
  const termsSections = useMemo(() => getTermsSections(t), [language, t]);

  useEffect(() => {
    const message = location.state?.ssoError;
    if (!message) return;
    setFormError(message);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    const remembered = getRememberedUsername();
    if (remembered) {
      setUsername(remembered);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.roleCode) {
      navigate(getDashboardRouteForRole(user.roleCode), { replace: true });
    }
  }, [isAuthenticated, user?.roleCode, navigate]);

  useEffect(() => {
    const schedule = window.requestIdleCallback
      ? window.requestIdleCallback.bind(window)
      : (cb) => setTimeout(cb, 200);
    const cancel = window.cancelIdleCallback
      ? window.cancelIdleCallback.bind(window)
      : clearTimeout;

    const id = schedule(() => prefetchDashboardRoutes());
    return () => cancel(id);
  }, []);

  useEffect(() => {
    if (!faqOpen && !legalModal) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setFaqOpen(false);
        setLegalModal(null);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [faqOpen, legalModal]);

  const validateForm = () => {
    const nextErrors = {
      username: validateRequired(username, 'validation.fieldRequired', t, t('login.emailLabel')),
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
      const { dashboard } = await login(username, password);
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

  const toggleFaqItem = (faqId) => {
    setExpandedFaqId((current) => (current === faqId ? null : faqId));
  };

  return (
    <div className="login-page">
      <LoginPageBackground />

      <header className="login-page__topbar">
        <div className="login-page__topbar-left">
          <span className="login-page__logo-mark login-page__logo-mark--topbar">
            <AppLogo size="sm" className="login-page__logo-mark-image" />
          </span>
          <button
            type="button"
            className="login-page__helpdesk-btn"
            onClick={() => setFaqOpen(true)}
            aria-haspopup="dialog"
          >
            {t('login.wfiSupport')}
          </button>
        </div>
        <div className="login-page__topbar-right">
          <div className="login-page__secure">
            <ShieldIcon />
            <span>{t('login.secureTrusted')}</span>
          </div>
          <span className="login-page__topbar-divider" aria-hidden="true" />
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
        <div className="login-page__brand">
          <span className="login-page__brand-title">{t('app.name')}</span>
          <p className="login-page__brand-subtitle">{t('app.subtitle')}</p>
        </div>

        <div className="login-page__card">
          <div className="login-page__card-logo">
            <span className="login-page__logo-mark login-page__logo-mark--card">
              <AppLogo size="lg" className="login-page__logo-mark-image" />
            </span>
          </div>

          <div className="login-page__card-header">
            <h1 className="login-page__title">{t('login.welcomeBack')}</h1>
          </div>

          {formError && (
            <div className="login-page__alert" role="alert">
              <span>{formError}</span>
            </div>
          )}

          <form className="login-page__form" onSubmit={handleSubmit} noValidate>
            <div className="login-page__field">
              <label htmlFor="login-username" className="login-page__label">
                {t('login.emailLabel')}
              </label>
              <div className="login-page__input-wrap">
                <span className="login-page__input-icon" aria-hidden="true">
                  <MailIcon />
                </span>
                <input
                  id="login-username"
                  type="text"
                  className={`login-page__input ${errors.username ? 'login-page__input--error' : ''}`}
                  placeholder={t('login.emailPlaceholder')}
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors((prev) => ({ ...prev, username: '' }));
                  }}
                />
              </div>
              {errors.username && <span className="login-page__error">{errors.username}</span>}
            </div>

            <div className="login-page__field">
              <label htmlFor="login-password" className="login-page__label">
                {t('login.passwordLabel')}
              </label>
              <div className="login-page__input-wrap">
                <span className="login-page__input-icon" aria-hidden="true">
                  <LockIcon />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`login-page__input login-page__input--password ${errors.password ? 'login-page__input--error' : ''}`}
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
              {isLoading ? <span className="login-page__spinner" aria-hidden="true" /> : t('auth.signIn')}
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

          <p className="login-page__demo-hint" aria-hidden="true">
            {t('auth.demo')}{' '}
            <strong>{LOGIN_DEMO_HINT.username}</strong> / <strong>{LOGIN_DEMO_HINT.password}</strong>
          </p>
        </div>
      </main>

      <footer className="login-page__footer">
        <p className="login-page__footer-text">
          <span>&copy; 2026 {t('app.name')}. {t('login.footerRights')}</span>
          <span className="login-page__footer-sep" aria-hidden="true">|</span>
          <button
            type="button"
            className="login-page__footer-link"
            onClick={() => setLegalModal('privacy')}
          >
            {t('login.privacyPolicy')}
          </button>
          <span className="login-page__footer-sep" aria-hidden="true">|</span>
          <button
            type="button"
            className="login-page__footer-link"
            onClick={() => setLegalModal('terms')}
          >
            {t('login.termsOfUse')}
          </button>
        </p>
      </footer>

      {legalModal && (
        <div
          className="login-page__faq-backdrop"
          role="presentation"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="login-page__faq-modal login-page__legal-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-legal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="login-page__faq-header">
              <div>
                <h2 id="login-legal-title" className="login-page__faq-title">
                  {legalModal === 'privacy' ? t('login.privacyPolicy') : t('login.termsOfUse')}
                </h2>
                <p className="login-page__faq-subtitle">
                  {legalModal === 'privacy' ? t('login.privacyUpdated') : t('login.termsUpdated')}
                </p>
              </div>
              <button
                type="button"
                className="login-page__faq-close"
                onClick={() => setLegalModal(null)}
                aria-label={legalModal === 'privacy' ? t('login.privacyClose') : t('login.termsClose')}
              >
                <CloseIcon />
              </button>
            </div>

            <div className="login-page__legal-body">
              <p className="login-page__legal-intro">
                {legalModal === 'privacy' ? t('login.privacy.intro') : t('login.terms.intro')}
              </p>
              {(legalModal === 'privacy' ? privacySections : termsSections).map((section) => (
                <section key={section.title} className="login-page__legal-section">
                  <h3>{section.title}</h3>
                  <p>{section.body}</p>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}

      {faqOpen && (
        <div
          className="login-page__faq-backdrop"
          role="presentation"
          onClick={() => setFaqOpen(false)}
        >
          <div
            className="login-page__faq-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-faq-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="login-page__faq-header">
              <div>
                <h2 id="login-faq-title" className="login-page__faq-title">{t('login.faqTitle')}</h2>
                <p className="login-page__faq-subtitle">{t('login.faqSubtitle')}</p>
              </div>
              <button
                type="button"
                className="login-page__faq-close"
                onClick={() => setFaqOpen(false)}
                aria-label={t('login.faqClose')}
              >
                <CloseIcon />
              </button>
            </div>

            <div className="login-page__faq-list">
              {loginFaqItems.map((item) => {
                const isExpanded = expandedFaqId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`login-page__faq-item ${isExpanded ? 'login-page__faq-item--open' : ''}`}
                  >
                    <button
                      type="button"
                      className="login-page__faq-question"
                      aria-expanded={isExpanded}
                      onClick={() => toggleFaqItem(item.id)}
                    >
                      <span>{item.question}</span>
                      <ChevronDownIcon />
                    </button>
                    {isExpanded && (
                      <div className="login-page__faq-answer">
                        <p>{item.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoginPage;
