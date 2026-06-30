import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../routes/routeConfig';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { useTranslation } from '../../context/LanguageContext';

const links = [
  { to: ROUTES.SETTINGS_PROFILE, labelKey: 'settingsNav.profile', end: true },
  { to: ROUTES.SETTINGS_NOTIFICATIONS, labelKey: 'settingsNav.emailTeams', end: true, roles: ['manager', 'hr', 'admin'] },
  { to: ROUTES.SETTINGS_SYSTEM, labelKey: 'settingsNav.system', end: true, roles: ['hr', 'admin'] },
];

function SettingsNav() {
  const { roleCode } = useRoleAccess();
  const { t } = useTranslation();
  const visibleLinks = links.filter(
    (link) => !link.roles || link.roles.includes(roleCode),
  );

  return (
    <nav className="settings-nav" aria-label="Settings navigation">
      {visibleLinks.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `settings-nav__link ${isActive ? 'settings-nav__link--active' : ''}`
          }
        >
          {t(link.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}

export default SettingsNav;
