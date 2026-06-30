import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { useDropdownClickOutside, useHeaderDropdownPosition } from '../../hooks/useHeaderDropdownPosition';
import './ReportsDropdown.css';

const REPORT_LINKS = [
  {
    to: ROUTES.REPORTS_ATTENDANCE,
    labelKey: 'app.reportsAttendance',
    descKey: 'app.reportsAttendanceDesc',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    to: ROUTES.REPORTS_LEAVE,
    labelKey: 'app.reportsLeave',
    descKey: 'app.reportsLeaveDesc',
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
    to: ROUTES.REPORTS_ANALYTICS,
    labelKey: 'app.reportsAnalytics',
    descKey: 'app.reportsAnalyticsDesc',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
  },
];

function ReportsDropdown() {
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
    <div className="reports-dropdown" ref={containerRef}>
      <button
        type="button"
        className={`reports-dropdown__trigger ${open ? 'reports-dropdown__trigger--active' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('app.reports')}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
        <span className="reports-dropdown__label">{t('app.reports')}</span>
        <svg className="reports-dropdown__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && panelStyle && createPortal(
        <div
          ref={panelRef}
          className="reports-dropdown__panel reports-dropdown__panel--portal"
          style={panelStyle}
          role="menu"
        >
          <div className="reports-dropdown__header">
            <span className="reports-dropdown__title">{t('app.reportsAndAnalytics')}</span>
          </div>
          <ul className="reports-dropdown__list">
            {REPORT_LINKS.map((link) => (
              <li key={link.to}>
                <button
                  type="button"
                  className="reports-dropdown__item"
                  role="menuitem"
                  onClick={() => handleNavigate(link.to)}
                >
                  <span className="reports-dropdown__item-icon">{link.icon}</span>
                  <span className="reports-dropdown__item-text">
                    <span className="reports-dropdown__item-label">{t(link.labelKey)}</span>
                    <span className="reports-dropdown__item-desc">{t(link.descKey)}</span>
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

export default ReportsDropdown;
