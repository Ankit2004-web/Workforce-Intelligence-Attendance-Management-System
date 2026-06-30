import { useState, useEffect } from 'react';
import { PageHeader } from '../../components';
import NotificationPreferenceCard from '../../components/NotificationPreferenceCard';
import { useNotifications } from '../../context/NotificationContext';
import { useTranslation } from '../../context/LanguageContext';
import NotificationNav from './NotificationNav';
import './notifications-shared.css';
import './NotificationPreferencesPage.css';

function NotificationPreferencesPage() {
  const { t } = useTranslation();
  const { preferences, updatePreference, savePreferences, resetPreferences, ensurePreferencesLoaded } = useNotifications();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void ensurePreferencesLoaded();
  }, [ensurePreferencesLoaded]);

  const handleSave = () => {
    savePreferences();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    resetPreferences();
    setSaved(false);
  };

  return (
    <div className="notif-page notification-preferences-page">
      <PageHeader
        title={t('notifications.preferencesTitle')}
        subtitle={t('notifications.preferencesSubtitle')}
      />

      <NotificationNav />

      {saved && (
        <div className="notif-success-toast" role="status">
          {t('notifications.saved')}
        </div>
      )}

      <div className="notification-preferences-page__intro">
        <p>{t('notifications.intro')}</p>
      </div>

      <div className="notification-preferences-page__grid">
        {Object.entries(preferences).map(([section, sectionPrefs]) => (
          <NotificationPreferenceCard
            key={section}
            section={section}
            preferences={sectionPrefs}
            onToggle={updatePreference}
          />
        ))}
      </div>

      <div className="notif-actions notification-preferences-page__actions">
        <button type="button" className="notif-btn notif-btn--primary" onClick={handleSave}>
          {t('notifications.savePreferences')}
        </button>
        <button type="button" className="notif-btn notif-btn--secondary" onClick={handleReset}>
          {t('notifications.resetDefaults')}
        </button>
      </div>
    </div>
  );
}

export default NotificationPreferencesPage;
