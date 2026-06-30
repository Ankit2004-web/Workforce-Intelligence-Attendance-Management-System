import { useEffect, useState } from 'react';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useTranslation } from '../../context/LanguageContext';
import './DashboardExecutiveHeader.css';

function getTimeGreeting(t) {
  const hour = new Date().getHours();
  if (hour < 12) return t('header.greetingMorning');
  if (hour < 17) return t('header.greetingAfternoon');
  return t('header.greetingEvening');
}

function formatHeaderDate(date, language) {
  const locale = language?.startsWith('en') ? 'en-GB' : language;
  return date.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function DashboardExecutiveHeader({
  title,
  systemHealthStatus = 'healthy',
  lastSyncLabel,
}) {
  const { firstName, name } = useUserProfile();
  const { t, language } = useTranslation();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const displayName = firstName || name?.split(' ')[0] || name || t('header.defaultName');
  const healthLabel = systemHealthStatus === 'healthy'
    ? t('dashboard.systemHealthHealthy')
    : systemHealthStatus === 'warning'
      ? t('dashboard.systemHealthDegraded')
      : t('dashboard.systemHealthDown');

  return (
    <header className="exec-header">
      <div className="exec-header__primary">
        <h1 className="exec-header__title">{title}</h1>
        <p className="exec-header__greeting">
          {getTimeGreeting(t)}, {displayName}
        </p>
        <time className="exec-header__date" dateTime={now.toISOString()}>
          {formatHeaderDate(now, language)}
        </time>
      </div>
      <div className="exec-header__meta">
        <div className="exec-header__status">
          <span className="exec-header__status-label">{t('dashboard.systemHealth')}</span>
          <span className={`exec-header__status-badge exec-header__status-badge--${systemHealthStatus}`}>
            {healthLabel}
          </span>
        </div>
        {lastSyncLabel && (
          <p className="exec-header__sync">
            {t('dashboard.lastSync')}: {lastSyncLabel}
          </p>
        )}
      </div>
    </header>
  );
}

export default DashboardExecutiveHeader;
