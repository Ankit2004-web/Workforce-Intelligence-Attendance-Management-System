import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../routes/routeConfig';
import { useTranslation } from '../../context/LanguageContext';

const links = [
  { to: ROUTES.NOTIFICATIONS, labelKey: 'notifications.nav.center', end: true },
  { to: ROUTES.NOTIFICATION_PREFERENCES, labelKey: 'notifications.nav.preferences', end: true },
];

function NotificationNav() {
  const { t } = useTranslation();

  return (
    <nav className="notif-nav" aria-label="Notification navigation">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `notif-nav__link ${isActive ? 'notif-nav__link--active' : ''}`
          }
        >
          {t(link.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}

export default NotificationNav;
