import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../routes/routeConfig';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { useTranslation } from '../../context/LanguageContext';

const links = [
  { to: ROUTES.LEAVE_APPLY, labelKey: 'leave.nav.apply', end: true },
  { to: ROUTES.LEAVE_HISTORY, labelKey: 'leave.nav.history', end: true },
  { to: ROUTES.LEAVE_APPROVAL, labelKey: 'leave.nav.approval', end: true, roles: ['manager', 'hr', 'admin'] },
];

function LeaveNav() {
  const { roleCode } = useRoleAccess();
  const { t } = useTranslation();
  const visibleLinks = links.filter(
    (link) => !link.roles || link.roles.includes(roleCode),
  );

  return (
    <nav className="leave-nav" aria-label="Leave navigation">
      {visibleLinks.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `leave-nav__link ${isActive ? 'leave-nav__link--active' : ''}`
          }
        >
          {t(link.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}

export default LeaveNav;
