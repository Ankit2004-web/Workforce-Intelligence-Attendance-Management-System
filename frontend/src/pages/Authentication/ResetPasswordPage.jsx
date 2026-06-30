import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  validatePasswordComplexity,
  validatePasswordMatch,
  getPasswordStrength,
} from '../../utils/validation';
import { resetPassword } from '../../services/authService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { AuthLogo } from '../../components/AppLogo/AppLogo';
import './auth-shared.css';
import './ResetPasswordPage.css';

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

const PASSWORD_RULE_KEYS = [
  { test: (p) => p.length >= 8, labelKey: 'auth.passwordRule8Chars' },
  { test: (p) => /[A-Z]/.test(p), labelKey: 'auth.passwordRuleUppercase' },
  { test: (p) => /[a-z]/.test(p), labelKey: 'auth.passwordRuleLowercase' },
  { test: (p) => /[0-9]/.test(p), labelKey: 'auth.passwordRuleNumber' },
  { test: (p) => /[^A-Za-z0-9]/.test(p), labelKey: 'auth.passwordRuleSpecial' },
];

function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const strength = getPasswordStrength(password, t);
  const token = new URLSearchParams(location.search).get('token') || '';

  const validateForm = () => {
    const nextErrors = {
      password: validatePasswordComplexity(password, t),
      confirmPassword: validatePasswordMatch(password, confirmPassword, t),
    };
    setErrors(nextErrors);
    return !nextErrors.password && !nextErrors.confirmPassword;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await resetPassword(token, password);
      setIsSuccess(true);
    } catch (err) {
      setErrors({ form: getErrorMessage(err, t('auth.updatePasswordError')) });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="reset-password-page auth-page">
        <div className="auth-card">
          <div className="auth-success-card">
            <div className="auth-success-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2 className="auth-success-card__title">{t('auth.passwordUpdatedTitle')}</h2>
            <p className="auth-success-card__message">
              {t('auth.passwordUpdatedMessage')}
            </p>
            <button
              type="button"
              className="auth-btn auth-btn--primary"
              onClick={() => navigate(ROUTES.LOGIN)}
            >
              {t('auth.goToSignIn')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reset-password-page auth-page">
      <div className="auth-card">
        <AuthLogo />

        <div className="auth-header">
          <h2 className="auth-header__title">{t('auth.resetPasswordTitle')}</h2>
          <p className="auth-header__subtitle">
            {t('auth.resetPasswordSubtitle')}
          </p>
        </div>
        {!token && (
          <div className="auth-alert auth-alert--error reset-password-page__alert" role="alert">
            {t('auth.tokenMissing')}
          </div>
        )}

        {errors.form && (
          <div className="auth-alert auth-alert--error reset-password-page__alert" role="alert">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errors.form}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="new-password" className="auth-label">
              {t('auth.newPassword')}
            </label>
            <div className="auth-input-wrapper">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                className={`auth-input auth-input--with-toggle ${errors.password ? 'auth-input--error' : ''}`}
                placeholder={t('auth.newPasswordPlaceholder')}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
              />
              <button
                type="button"
                className="auth-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
            {errors.password && <span className="auth-error">{errors.password}</span>}

            {password && (
              <div className="reset-password-page__strength">
                <div className="reset-password-page__strength-bar">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`reset-password-page__strength-segment ${
                        strength.score >= level
                          ? `reset-password-page__strength-segment--${strength.score}`
                          : ''
                      }`}
                    />
                  ))}
                </div>
                <span className="reset-password-page__strength-label">
                  {strength.label}
                </span>
              </div>
            )}

            <ul className="reset-password-page__rules">
              {PASSWORD_RULE_KEYS.map((rule) => (
                <li
                  key={rule.labelKey}
                  className={`reset-password-page__rule ${
                    rule.test(password) ? 'reset-password-page__rule--met' : ''
                  }`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {t(rule.labelKey)}
                </li>
              ))}
            </ul>
          </div>

          <div className="auth-field">
            <label htmlFor="confirm-password" className="auth-label">
              {t('auth.confirmPassword')}
            </label>
            <div className="auth-input-wrapper">
              <input
                id="confirm-password"
                type={showConfirm ? 'text' : 'password'}
                className={`auth-input auth-input--with-toggle ${errors.confirmPassword ? 'auth-input--error' : ''}`}
                placeholder={t('auth.confirmPasswordPlaceholder')}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) {
                    setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }
                }}
              />
              <button
                type="button"
                className="auth-toggle-btn"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                <EyeIcon open={showConfirm} />
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="auth-error">{errors.confirmPassword}</span>
            )}
          </div>

          <button
            type="submit"
            className="auth-btn auth-btn--primary"
            disabled={isLoading || !token}
          >
            {isLoading ? <span className="auth-btn__spinner" /> : t('auth.savePassword')}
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

export default ResetPasswordPage;
