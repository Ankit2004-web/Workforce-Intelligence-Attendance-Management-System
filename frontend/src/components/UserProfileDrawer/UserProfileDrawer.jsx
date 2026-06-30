import RoleBadge from '../RoleBadge';
import UserStatusBadge from '../UserStatusBadge';
import ProfileAvatar from '../ProfileAvatar/ProfileAvatar';
import { formatLastLogin, getPermissionsSummary } from '../../services/mockRbacData';
import { useTranslation } from '../../context/LanguageContext';
import './UserProfileDrawer.css';

function UserProfileDrawer({ user, matrix, isOpen, onClose }) {
  const { t } = useTranslation();

  if (!isOpen || !user) return null;

  const summary = getPermissionsSummary(user.roleId, matrix);

  return (
    <>
      <div className="user-drawer__backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="user-drawer" role="dialog" aria-labelledby="user-drawer-title">
        <div className="user-drawer__header">
          <div className="user-drawer__profile">
            <ProfileAvatar name={user.name} size="md" />
            <div>
              <h2 id="user-drawer-title" className="user-drawer__name">{user.name}</h2>
              <p className="user-drawer__email">{user.email}</p>
            </div>
          </div>
          <button type="button" className="user-drawer__close" onClick={onClose} aria-label={t('common.close')}>×</button>
        </div>

        <div className="user-drawer__body">
          <section className="user-drawer__section">
            <h3 className="user-drawer__section-title">{t('userMgmt.userInformation')}</h3>
            <dl className="user-drawer__info-grid">
              <div><dt>{t('userMgmt.username')}</dt><dd>{user.username}</dd></div>
              <div><dt>{t('filter.department')}</dt><dd>{user.department}</dd></div>
              <div><dt>{t('userMgmt.phone')}</dt><dd>{user.phone}</dd></div>
              <div><dt>{t('filter.status')}</dt><dd><UserStatusBadge status={user.status} /></dd></div>
              <div><dt>{t('table.lastLogin')}</dt><dd>{formatLastLogin(user.lastLogin, t)}</dd></div>
              <div><dt>{t('userMgmt.created')}</dt><dd>{user.createdAt}</dd></div>
            </dl>
          </section>

          <section className="user-drawer__section">
            <h3 className="user-drawer__section-title">{t('userMgmt.assignedRoles')}</h3>
            <div className="user-drawer__roles">
              <RoleBadge role={user.role} />
            </div>
          </section>

          <section className="user-drawer__section">
            <h3 className="user-drawer__section-title">{t('userMgmt.permissionsSummary')}</h3>
            <div className="user-drawer__perm-summary">
              <div className="user-drawer__perm-stat">
                <span className="user-drawer__perm-value">{summary.modules}</span>
                <span className="user-drawer__perm-label">{t('userMgmt.modules')}</span>
              </div>
              <div className="user-drawer__perm-stat">
                <span className="user-drawer__perm-value">{summary.actions}</span>
                <span className="user-drawer__perm-label">{t('userMgmt.permissions')}</span>
              </div>
            </div>
          </section>

          <section className="user-drawer__section">
            <h3 className="user-drawer__section-title">{t('userMgmt.activityLog')}</h3>
            <ul className="user-drawer__activity">
              {user.activityLog?.map((entry, i) => (
                <li key={i} className="user-drawer__activity-item">
                  <span className="user-drawer__activity-action">{entry.action}</span>
                  <span className="user-drawer__activity-meta">
                    {formatLastLogin(entry.timestamp, t)} · {entry.ip}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </aside>
    </>
  );
}

export default UserProfileDrawer;
