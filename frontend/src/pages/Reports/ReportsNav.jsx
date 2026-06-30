import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../routes/routeConfig';
import { useTranslation } from '../../context/LanguageContext';

const links = [
  { to: ROUTES.REPORTS_ATTENDANCE, labelKey: 'reports.nav.attendance', end: true },
  { to: ROUTES.REPORTS_LEAVE, labelKey: 'reports.nav.leave', end: true },
  { to: ROUTES.REPORTS_ANALYTICS, labelKey: 'reports.nav.analytics', end: true },
];

function ReportsNav() {
  const { t } = useTranslation();

  return (
    <nav className="reports-nav" aria-label="Reports navigation">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `reports-nav__link ${isActive ? 'reports-nav__link--active' : ''}`
          }
        >
          {t(link.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}

export default ReportsNav;
