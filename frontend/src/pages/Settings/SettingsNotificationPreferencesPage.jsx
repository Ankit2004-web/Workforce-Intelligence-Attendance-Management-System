import { useState, useEffect } from 'react';
import { PageHeader } from '../../components';
import NotificationPreferenceCard from '../../components/NotificationPreferenceCard';
import { useNotifications } from '../../context/NotificationContext';
import { useTranslation } from '../../context/LanguageContext';
import { loadDeliveryLog } from '../../services/notificationPreferencesStore';
import SettingsNav from './SettingsNav';
import SettingsLogoutCard from './SettingsLogoutCard';
import '../Notifications/notifications-shared.css';
import '../Notifications/NotificationPreferencesPage.css';
import './settings-shared.css';

const CHANNEL_LABEL_KEYS = {
  email: 'notifications.channel.email',
  teams: 'notifications.channel.teams',
  'in-app': 'notifications.channel.inApp',
};

function SettingsNotificationPreferencesPage() {
  const { t } = useTranslation();
  const {
    preferences,
    updatePreference,
    savePreferences,
    resetPreferences,
    ensurePreferencesLoaded,
    loading,
    error,
  } = useNotifications();
  const [saved, setSaved] = useState(false);
  const [deliveryLog] = useState(() => loadDeliveryLog());

  useEffect(() => {
    void ensurePreferencesLoaded();
  }, [ensurePreferencesLoaded]);

  const handleSave = async () => {
    const ok = await savePreferences();
    setSaved(ok);
    if (ok) {
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const handleReset = () => {
    resetPreferences();
    setSaved(false);
  };

  return (
    <div className="settings-page notification-preferences-page">
      <PageHeader
        title={t('notifications.settingsTitle')}
        subtitle={t('notifications.settingsSubtitle')}
      />

      <SettingsNav />
      {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}

      {saved && (
        <div className="notif-success-toast" role="status">
          {t('notifications.savedLeave')}
        </div>
      )}

      <div className="notification-preferences-page__intro">
        <p>{t('notifications.settingsIntro')}</p>
      </div>

      {loading ? (
        <p className="emp-loading">{t('common.loading')}</p>
      ) : (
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
      )}

      {deliveryLog.length > 0 && (
        <section className="settings-card" aria-label={t('notifications.recentDeliveries')}>
          <h3 className="settings-card__title">{t('notifications.recentDeliveries')}</h3>
          <ul className="settings-delivery-log">
            {deliveryLog.slice(0, 5).map((entry) => (
              <li key={entry.id}>
                <strong>{t(CHANNEL_LABEL_KEYS[entry.channel] ?? entry.channel, entry.channel)}</strong>
                {' — '}
                {entry.detail}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="notif-actions notification-preferences-page__actions">
        <button type="button" className="notif-btn notif-btn--primary" onClick={handleSave}>
          {t('notifications.savePreferences')}
        </button>
        <button type="button" className="notif-btn notif-btn--secondary" onClick={handleReset}>
          {t('notifications.resetDefaults')}
        </button>
      </div>

      <div className="settings-layout settings-logout-section">
        <SettingsLogoutCard />
      </div>
    </div>
  );
}

export default SettingsNotificationPreferencesPage;
