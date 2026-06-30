import { useTranslation } from '../../context/LanguageContext';
import './NotificationPreferenceCard.css';

const CHANNELS = [
  { key: 'inApp', labelKey: 'notifications.channel.inApp' },
  { key: 'email', labelKey: 'notifications.channel.email' },
  { key: 'teams', labelKey: 'notifications.channel.teams' },
];

function NotificationPreferenceCard({ section, preferences, onToggle }) {
  const { t } = useTranslation();
  const titleKey = preferences.titleKey ?? preferences.title;

  return (
    <section className="notification-preference-card">
      <h3 className="notification-preference-card__title">
        {titleKey?.includes('.') ? t(titleKey) : titleKey}
      </h3>

      <div className="notification-preference-card__table">
        <div className="notification-preference-card__header-row">
          <span className="notification-preference-card__col-label">{t('notifications.col.notification')}</span>
          {CHANNELS.map((ch) => (
            <span key={ch.key} className="notification-preference-card__col-channel">{t(ch.labelKey)}</span>
          ))}
        </div>

        {preferences.items.map((item) => {
          const itemLabelKey = item.labelKey ?? item.label;
          const itemLabel = itemLabelKey?.includes('.') ? t(itemLabelKey) : itemLabelKey;
          return (
            <div key={item.id} className="notification-preference-card__row">
              <span className="notification-preference-card__item-label">{itemLabel}</span>
              {CHANNELS.map((ch) => (
                <label key={ch.key} className="notification-preference-card__toggle">
                  <input
                    type="checkbox"
                    className="notification-preference-card__toggle-input"
                    checked={item[ch.key]}
                    onChange={(e) => onToggle(section, item.id, ch.key, e.target.checked)}
                    aria-label={`${itemLabel} via ${t(ch.labelKey)}`}
                  />
                  <span className="notification-preference-card__toggle-slider" />
                </label>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default NotificationPreferenceCard;
