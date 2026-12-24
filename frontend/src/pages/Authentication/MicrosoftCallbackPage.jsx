import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { completeMicrosoftSignIn } from '../../services/authService';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import './LoginPage.css';

function MicrosoftCallbackPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const message = t('auth.ssoRedirectPending');

  useEffect(() => {
    let active = true;

    completeMicrosoftSignIn()
      .then(({ dashboard }) => {
        if (active) navigate(dashboard, { replace: true });
      })
      .catch((err) => {
        if (!active) return;
        const text = err.message === 'MICROSOFT_CANCELLED'
          ? t('auth.microsoftCancelled')
          : err.message === 'MICROSOFT_INCOMPLETE'
            ? t('auth.microsoftIncomplete')
            : err.message === 'MICROSOFT_NOT_CONFIGURED'
              ? t('auth.ssoNotConfigured')
              : (err.message || t('auth.microsoftIncomplete'));
        navigate(ROUTES.LOGIN, { replace: true, state: { ssoError: text } });
      });

    return () => { active = false; };
  }, [navigate, t]);

  return (
    <div className="login-page">
      <main className="login-page__main">
        <p className="login-page__subtitle">{message}</p>
      </main>
    </div>
  );
}

export default MicrosoftCallbackPage;
