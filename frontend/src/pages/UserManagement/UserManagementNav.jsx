import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../routes/routeConfig';
import { useTranslation } from '../../context/LanguageContext';

const links = [
  { to: ROUTES.USERS, labelKey: 'userMgmt.nav.users', end: true },
  { to: ROUTES.ROLES, labelKey: 'userMgmt.nav.roles', end: true },
  { to: ROUTES.PERMISSIONS, labelKey: 'userMgmt.nav.permissions', end: true },
];

function UserManagementNav() {
  const { t } = useTranslation();

  return (
    <nav className="um-nav" aria-label="User management navigation">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `um-nav__link ${isActive ? 'um-nav__link--active' : ''}`
          }
        >
          {t(link.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}

export default UserManagementNav;
