import { useLocation, useNavigate } from 'react-router-dom';
import GlobalSearch from '../GlobalSearch/GlobalSearch';
import NotificationDropdown from '../NotificationDropdown';
import ReportsDropdown from '../ReportsDropdown';
import AdminDropdown from '../AdminDropdown';
import ProfileAvatar from '../ProfileAvatar/ProfileAvatar';
import { useUserProfile } from '../../hooks/useUserProfile';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { NAV_MODULES } from '../../config/roleAccess';
import './TopNav.css';

const pageTitleKeys = {
  '/dashboard': 'page.dashboard',
  '/dashboard/employee': 'page.dashboardEmployee',
  '/dashboard/manager': 'page.dashboardManager',
  '/dashboard/hr': 'page.dashboardHr',
  '/dashboard/admin': 'page.dashboardAdmin',
  '/employees': 'page.employees',
  '/employees/add': 'page.employeesAdd',
  '/attendance': 'page.attendanceToday',
  '/attendance/history': 'page.attendanceHistory',
  '/attendance/approval': 'page.attendanceApproval',
  '/leave': 'page.leave',
  '/leave/apply': 'page.leaveApply',
  '/leave/history': 'page.leaveHistory',
  '/leave/approval': 'page.leaveApproval',
  '/shift/calendar': 'page.shiftCalendar',
  '/shift/assignment': 'page.shiftAssignment',
  '/notifications': 'page.notifications',
  '/notifications/preferences': 'page.notificationPreferences',
  '/reports': 'page.reports',
  '/reports/attendance': 'page.reportsAttendance',
  '/reports/leave': 'page.reportsLeave',
  '/reports/analytics': 'page.reportsAnalytics',
  '/users': 'page.users',
  '/roles': 'page.roles',
  '/permissions': 'page.permissions',
  '/settings': 'page.settings',
  '/settings/profile': 'page.settingsProfile',
  '/settings/system': 'page.settingsSystem',
  '/success': 'page.success',
};

function getPageTitle(pathname, t) {
  if (pageTitleKeys[pathname]) return t(pageTitleKeys[pathname]);
  if (pathname.startsWith('/employees/edit/')) return t('page.employeesEdit');
  if (pathname.match(/^\/employees\/[^/]+$/)) return t('page.employeesDetails');
  return t('page.default');
}

function TopNav({ onMenuToggle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { name, firstName, lastName, profilePictureUrl } = useUserProfile();
  const { canAccessModule, isAdmin } = useRoleAccess();
  const { t } = useTranslation();
  const pageTitle = getPageTitle(location.pathname, t);

  return (
    <header className="top-nav">
      <div className="top-nav__left">
        <button
          type="button"
          className="top-nav__menu-btn"
          onClick={onMenuToggle}
          aria-label={t('common.toggleMenu')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className="top-nav__heading">
          <h1 className="top-nav__title">{pageTitle}</h1>
        </div>
      </div>

      <div className="top-nav__center">
        <GlobalSearch />
      </div>

      <div className="top-nav__right">
        {isAdmin && <AdminDropdown />}
        {canAccessModule(NAV_MODULES.REPORTS) && <ReportsDropdown />}
        {canAccessModule(NAV_MODULES.NOTIFICATIONS) && <NotificationDropdown />}

        <div className="top-nav__divider" />

        <button
          type="button"
          className="top-nav__profile"
          aria-label={t('common.openProfile')}
          onClick={() => navigate(ROUTES.SETTINGS_PROFILE)}
        >
          <ProfileAvatar
            name={name}
            firstName={firstName}
            lastName={lastName}
            imageUrl={profilePictureUrl}
            size="sm"
          />
          <span className="top-nav__profile-name">{name}</span>
          <svg
            className="top-nav__chevron"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>
    </header>
  );
}

export default TopNav;
