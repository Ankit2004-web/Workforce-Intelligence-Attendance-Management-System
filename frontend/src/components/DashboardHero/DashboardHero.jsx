import { useEffect, useState } from 'react';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useTranslation } from '../../context/LanguageContext';
import './DashboardHero.css';

function getTimeGreeting(t) {
  const hour = new Date().getHours();
  if (hour < 12) return t('header.greetingMorning');
  if (hour < 17) return t('header.greetingAfternoon');
  return t('header.greetingEvening');
}

function formatHeroDate(date, language) {
  const locale = language?.startsWith('en') ? 'en-GB' : language;
  return date.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatHeroTime(date, language) {
  const locale = language?.startsWith('en') ? 'en-US' : language;
  return date.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * @param {{ employees?: string|number, present?: string|number, leave?: string|number }} executiveStats
 */
function DashboardHero({ executiveStats }) {
  const { firstName, name } = useUserProfile();
  const { t, language } = useTranslation();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const displayName = firstName || name?.split(' ')[0] || name || t('header.defaultName');
  const greeting = getTimeGreeting(t);
  const showStats = executiveStats
    && (executiveStats.employees != null || executiveStats.present != null || executiveStats.leave != null);

  return (
    <section className="dashboard-hero" aria-label={t('hero.ariaLabel')}>
      <div className="dashboard-hero__ambient" aria-hidden="true">
        <span className="dashboard-hero__orb dashboard-hero__orb--1" />
        <span className="dashboard-hero__orb dashboard-hero__orb--2" />
        <span className="dashboard-hero__orb dashboard-hero__orb--3" />
        <span className="dashboard-hero__glass dashboard-hero__glass--1" />
        <span className="dashboard-hero__glass dashboard-hero__glass--2" />
      </div>

      <div className="dashboard-hero__content">
        <div className="dashboard-hero__main">
          <h1 className="dashboard-hero__greeting">
            {greeting}, {displayName} 👋
          </h1>
          <p className="dashboard-hero__welcome">{t('hero.welcomeLine')}</p>
          <p className="dashboard-hero__subtitle">{t('hero.overviewLine')}</p>

          <div className="dashboard-hero__datetime">
            <time dateTime={now.toISOString()} className="dashboard-hero__date">
              {formatHeroDate(now, language)}
            </time>
            <span className="dashboard-hero__datetime-sep" aria-hidden="true">·</span>
            <span className="dashboard-hero__time">{formatHeroTime(now, language)}</span>
          </div>
        </div>

        {showStats && (
          <div className="dashboard-hero__stats">
            {executiveStats.employees != null && (
              <div className="dashboard-hero__stat">
                <span className="dashboard-hero__stat-icon" aria-hidden="true">👥</span>
                <div className="dashboard-hero__stat-body">
                  <span className="dashboard-hero__stat-label">{t('hero.statEmployees')}</span>
                  <span className="dashboard-hero__stat-value">{executiveStats.employees}</span>
                </div>
              </div>
            )}
            {executiveStats.present != null && (
              <div className="dashboard-hero__stat">
                <span className="dashboard-hero__stat-icon" aria-hidden="true">✅</span>
                <div className="dashboard-hero__stat-body">
                  <span className="dashboard-hero__stat-label">{t('hero.statPresent')}</span>
                  <span className="dashboard-hero__stat-value">{executiveStats.present}</span>
                </div>
              </div>
            )}
            {executiveStats.leave != null && (
              <div className="dashboard-hero__stat">
                <span className="dashboard-hero__stat-icon" aria-hidden="true">📅</span>
                <div className="dashboard-hero__stat-body">
                  <span className="dashboard-hero__stat-label">{t('hero.statLeave')}</span>
                  <span className="dashboard-hero__stat-value">{executiveStats.leave}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default DashboardHero;
