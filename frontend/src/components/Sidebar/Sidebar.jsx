import { memo, useCallback, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ROUTES } from '../../routes/routeConfig';
import { NAV_MODULES } from '../../config/roleAccess';
import { prefetchRoute } from '../../routes/routePrefetch';
import AppLogo from '../AppLogo/AppLogo';
import ProfileAvatar from '../ProfileAvatar/ProfileAvatar';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { useTranslation } from '../../context/LanguageContext';
import './Sidebar.css';

const navItems = [
  {
    labelKey: 'nav.dashboard',
    module: NAV_MODULES.DASHBOARD,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    labelKey: 'nav.employees',
    path: ROUTES.EMPLOYEES,
    module: NAV_MODULES.EMPLOYEES,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    labelKey: 'nav.attendance',
    path: ROUTES.ATTENDANCE,
    module: NAV_MODULES.ATTENDANCE,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    labelKey: 'nav.leave',
    path: ROUTES.LEAVE_APPLY,
    module: NAV_MODULES.LEAVE,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    labelKey: 'nav.shifts',
    path: ROUTES.SHIFT_CALENDAR,
    module: NAV_MODULES.SHIFTS,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
      </svg>
    ),
  },
  {
    labelKey: 'nav.notifications',
    path: ROUTES.NOTIFICATIONS,
    module: NAV_MODULES.NOTIFICATIONS,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  },
  {
    labelKey: 'nav.reports',
    path: ROUTES.REPORTS_ATTENDANCE,
    module: NAV_MODULES.REPORTS,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
  },
  {
    labelKey: 'nav.administration',
    path: ROUTES.USERS,
    module: NAV_MODULES.ADMINISTRATION,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    labelKey: 'nav.settings',
    path: ROUTES.SETTINGS_PROFILE,
    module: NAV_MODULES.SETTINGS,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const { name, firstName, lastName, role, profilePictureUrl } = useUserProfile();
  const { canAccessModule, dashboardRoute } = useRoleAccess();
  const { t } = useTranslation();

  const visibleNavItems = useMemo(
    () => navItems
      .filter((item) => canAccessModule(item.module))
      .map((item) => ({
        ...item,
        path: item.module === NAV_MODULES.DASHBOARD ? dashboardRoute : item.path,
      })),
    [canAccessModule, dashboardRoute],
  );

  const isNavActive = useCallback((path) => {
    if (path.startsWith('/dashboard')) {
      return location.pathname.startsWith('/dashboard');
    }
    if (path.startsWith('/attendance')) {
      return location.pathname.startsWith('/attendance');
    }
    if (path.startsWith('/leave')) {
      return location.pathname.startsWith('/leave');
    }
    if (path.startsWith('/shift')) {
      return location.pathname.startsWith('/shift');
    }
    if (path.startsWith('/notifications')) {
      return location.pathname.startsWith('/notifications');
    }
    if (path.startsWith('/reports')) {
      return location.pathname.startsWith('/reports');
    }
    if (path.startsWith('/users') || path === ROUTES.USERS) {
      return location.pathname.startsWith('/users')
        || location.pathname.startsWith('/roles')
        || location.pathname.startsWith('/permissions');
    }
    if (path.startsWith('/settings')) {
      return location.pathname.startsWith('/settings');
    }
    return location.pathname === path;
  }, [location.pathname]);

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
      <div className="sidebar__header">
        <div className="sidebar__logo">
          <AppLogo size="sm" className="sidebar__logo-icon" />
          <div className="sidebar__logo-text">
            <span className="sidebar__logo-title">{t('app.name')}</span>
            <span className="sidebar__logo-subtitle">{t('app.subtitle')}</span>
          </div>
        </div>
        <button
          type="button"
          className="sidebar__close"
          onClick={onClose}
          aria-label={t('common.closeNav')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <nav className="sidebar__nav" aria-label="Main navigation">
        <ul className="sidebar__nav-list">
          {visibleNavItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={() =>
                    `sidebar__nav-link ${isNavActive(item.path) ? 'sidebar__nav-link--active' : ''}`
                  }
                  onClick={onClose}
                  onMouseEnter={() => prefetchRoute(item.path)}
                  onFocus={() => prefetchRoute(item.path)}
                >
                  <span className="sidebar__nav-icon">{item.icon}</span>
                  <span className="sidebar__nav-label">{t(item.labelKey)}</span>
                </NavLink>
              </li>
            ))}
        </ul>
      </nav>

      <div className="sidebar__footer">
        <NavLink
          to={ROUTES.SETTINGS_PROFILE}
          className={({ isActive }) =>
            `sidebar__user ${isActive ? 'sidebar__user--active' : ''}`
          }
          onClick={onClose}
          aria-label={t('common.openProfile')}
        >
          <ProfileAvatar
            name={name}
            firstName={firstName}
            lastName={lastName}
            imageUrl={profilePictureUrl}
          />
          <div className="sidebar__user-info">
            <span className="sidebar__user-name">{name}</span>
            <span className="sidebar__user-role">{role}</span>
          </div>
        </NavLink>
      </div>
    </aside>
  );
}

export default memo(Sidebar);
