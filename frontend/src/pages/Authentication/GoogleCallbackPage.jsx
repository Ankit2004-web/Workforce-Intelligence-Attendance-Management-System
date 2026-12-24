import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { completeGoogleSignIn } from '../../services/authService';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import './LoginPage.css';

function GoogleCallbackPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const message = t('auth.googleSigningIn');

  useEffect(() => {
    let active = true;

    completeGoogleSignIn()
      .then(({ dashboard }) => {
        if (active) navigate(dashboard, { replace: true });
      })
      .catch((err) => {
        if (!active) return;
        const text = err.message === 'GOOGLE_CANCELLED'
          ? t('auth.googleCancelled')
          : err.message === 'GOOGLE_INCOMPLETE'
            ? t('auth.googleIncomplete')
            : err.message === 'GOOGLE_NOT_CONFIGURED'
              ? t('auth.googleNotConfigured')
              : (err.message || t('auth.googleIncomplete'));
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

export default GoogleCallbackPage;
