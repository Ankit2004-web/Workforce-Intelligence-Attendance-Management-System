import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../routes/routeConfig';
import { useTranslation } from '../../context/LanguageContext';

const links = [
  { to: ROUTES.SHIFT_CALENDAR, labelKey: 'shift.calendarTitle', end: true },
  { to: ROUTES.SHIFT_ASSIGNMENT, labelKey: 'shift.assignmentTitle', end: true },
];

function ShiftNav() {
  const { t } = useTranslation();

  return (
    <nav className="shift-nav" aria-label="Shift navigation">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `shift-nav__link ${isActive ? 'shift-nav__link--active' : ''}`
          }
        >
          {t(link.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}

export default ShiftNav;
