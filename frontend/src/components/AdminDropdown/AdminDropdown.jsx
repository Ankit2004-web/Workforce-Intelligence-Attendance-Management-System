import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { useDropdownClickOutside, useHeaderDropdownPosition } from '../../hooks/useHeaderDropdownPosition';
import './AdminDropdown.css';

const ADMIN_LINKS = [
  {
    to: ROUTES.USERS,
    labelKey: 'search.adminUsers',
    descKey: 'search.adminUsersDesc',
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
    to: ROUTES.ROLES,
    labelKey: 'search.adminRoles',
    descKey: 'search.adminRolesDesc',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    to: ROUTES.PERMISSIONS,
    labelKey: 'search.adminPermissions',
    descKey: 'search.adminPermissionsDesc',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
];

function AdminDropdown() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const panelRef = useRef(null);
  const navigate = useNavigate();
  const panelStyle = useHeaderDropdownPosition(containerRef, open, { align: 'right', gap: 8, width: 300 });

  useDropdownClickOutside([containerRef, panelRef], open, () => setOpen(false));

  const handleNavigate = (path) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <div className="admin-dropdown" ref={containerRef}>
      <button
        type="button"
        className={`admin-dropdown__trigger ${open ? 'admin-dropdown__trigger--active' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('search.admin')}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
        <span className="admin-dropdown__label">{t('app.admin')}</span>
        <svg className="admin-dropdown__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && panelStyle && createPortal(
        <div
          ref={panelRef}
          className="admin-dropdown__panel admin-dropdown__panel--portal"
          style={panelStyle}
          role="menu"
        >
          <div className="admin-dropdown__header">
            <span className="admin-dropdown__title">{t('search.admin')}</span>
          </div>
          <ul className="admin-dropdown__list">
            {ADMIN_LINKS.map((link) => (
              <li key={link.to}>
                <button
                  type="button"
                  className="admin-dropdown__item"
                  role="menuitem"
                  onClick={() => handleNavigate(link.to)}
                >
                  <span className="admin-dropdown__item-icon">{link.icon}</span>
                  <span className="admin-dropdown__item-text">
                    <span className="admin-dropdown__item-label">{t(link.labelKey)}</span>
                    <span className="admin-dropdown__item-desc">{t(link.descKey)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>,
        document.body,
      )}
    </div>
  );
}

export default AdminDropdown;
