import { useState } from 'react';
import { Link } from 'react-router-dom';
import { validateEmail } from '../../utils/validation';
import { forgotPassword } from '../../services/authService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { AuthLogo } from '../../components/AppLogo/AppLogo';
import './auth-shared.css';
import './ForgotPasswordPage.css';

function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [sentEmail, setSentEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailError = validateEmail(email, t);
    setError(emailError);
    if (emailError) return;

    setIsLoading(true);
    try {
      await forgotPassword(email);
      setSentEmail(email);
      setIsSuccess(true);
    } catch (err) {
      setError(getErrorMessage(err, t('auth.resetLinkError')));
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="forgot-password-page auth-page">
        <div className="auth-card">
          <div className="auth-success-card">
            <div className="auth-success-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2 className="auth-success-card__title">{t('auth.checkEmailTitle')}</h2>
            <p className="auth-success-card__message">
              {t('auth.checkEmailMessage', { email: sentEmail })}
            </p>
            <Link to={ROUTES.RESET_PASSWORD} className="auth-btn auth-btn--primary">
              {t('auth.continueToReset')}
            </Link>
          </div>

          <Link to={ROUTES.LOGIN} className="auth-back">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            {t('auth.backToSignIn')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="forgot-password-page auth-page">
      <div className="auth-card">
        <AuthLogo />

        <div className="auth-header">
          <h2 className="auth-header__title">{t('auth.forgotPasswordTitle')}</h2>
          <p className="auth-header__subtitle">
            {t('auth.forgotPasswordSubtitle')}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="forgot-email" className="auth-label">
              {t('auth.emailAddress')}
            </label>
            <input
              id="forgot-email"
              type="email"
              className={`auth-input ${error ? 'auth-input--error' : ''}`}
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
            />
            {error && <span className="auth-error">{error}</span>}
          </div>

          <button
            type="submit"
            className="auth-btn auth-btn--primary"
            disabled={isLoading}
          >
            {isLoading ? <span className="auth-btn__spinner" /> : t('auth.sendResetLink')}
          </button>
        </form>

        <Link to={ROUTES.LOGIN} className="auth-back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          {t('auth.backToSignIn')}
        </Link>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
