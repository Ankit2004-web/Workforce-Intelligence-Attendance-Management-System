import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../routes/routeConfig';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { useTranslation } from '../../context/LanguageContext';

const links = [
  { to: ROUTES.ATTENDANCE, labelKey: 'attendance.nav.today', end: true },
  { to: ROUTES.ATTENDANCE_HISTORY, labelKey: 'attendance.nav.history', end: true },
  { to: ROUTES.ATTENDANCE_APPROVAL, labelKey: 'attendance.nav.approval', end: true, roles: ['manager', 'hr', 'admin'] },
];

function AttendanceNav() {
  const { roleCode } = useRoleAccess();
  const { t } = useTranslation();
  const visibleLinks = links.filter(
    (link) => !link.roles || link.roles.includes(roleCode),
  );

  return (
    <nav className="att-nav" aria-label="Attendance navigation">
      {visibleLinks.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `att-nav__link ${isActive ? 'att-nav__link--active' : ''}`
          }
        >
          {t(link.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}

export default AttendanceNav;
