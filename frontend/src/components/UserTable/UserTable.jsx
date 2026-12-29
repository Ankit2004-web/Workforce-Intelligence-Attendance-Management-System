import { useEffect, useState, useMemo } from 'react';
import RoleBadge from '../RoleBadge';
import UserStatusBadge from '../UserStatusBadge';
import ProfileAvatar from '../ProfileAvatar/ProfileAvatar';
import { formatLastLogin } from '../../services/mockRbacData';
import { useTranslation } from '../../context/LanguageContext';
import './UserTable.css';

function UserTable({
  users,
  onView,
  onEdit,
  onActivate,
  onDeactivate,
  onResetPassword,
  emptyMessage,
}) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const resolvedEmptyMessage = emptyMessage ?? t('userMgmt.noUsersFound');

  const leadId = users[0]?.id;
  useEffect(() => {
    setPage(1);
  }, [leadId]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return users.slice(start, start + pageSize);
  }, [users, page]);

  const totalPages = Math.ceil(users.length / pageSize) || 1;

  if (!users.length) {
    return (
      <div className="user-table user-table--empty">
        <p>{resolvedEmptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="user-table">
      <div className="user-table__wrapper">
        <table className="user-table__table">
          <thead>
            <tr>
              <th>{t('table.employeeName')}</th>
              <th>{t('table.username')}</th>
              <th>{t('table.email')}</th>
              <th>{t('table.assignedRole')}</th>
              <th>{t('filter.status')}</th>
              <th>{t('table.lastLogin')}</th>
              <th>{t('table.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((user) => (
              <tr key={user.id} className="user-table__row">
                <td>
                  <div className="user-table__name-cell">
                    <ProfileAvatar name={user.name} size="sm" />
                    <span className="user-table__name">{user.name}</span>
                  </div>
                </td>
                <td className="user-table__mono">{user.username}</td>
                <td>{user.email}</td>
                <td><RoleBadge role={user.role} /></td>
                <td><UserStatusBadge status={user.status} /></td>
                <td className="user-table__muted">{formatLastLogin(user.lastLogin, t)}</td>
                <td>
                  <div className="user-table__actions">
                    <button type="button" className="user-table__action" onClick={() => onView?.(user)} title={t('table.view')}>{t('table.view')}</button>
                    <button type="button" className="user-table__action" onClick={() => onEdit?.(user)} title={t('table.edit')}>{t('table.edit')}</button>
                    {user.status === 'inactive' ? (
                      <button type="button" className="user-table__action user-table__action--success" onClick={() => onActivate?.(user)}>{t('userMgmt.activate')}</button>
                    ) : user.status !== 'locked' && (
                      <button type="button" className="user-table__action user-table__action--warning" onClick={() => onDeactivate?.(user)}>{t('userMgmt.deactivate')}</button>
                    )}
                    <button type="button" className="user-table__action" onClick={() => onResetPassword?.(user)}>{t('userMgmt.resetPassword')}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="user-table__pagination">
          <span className="user-table__page-info">
            {t('table.showing', {
              from: (page - 1) * pageSize + 1,
              to: Math.min(page * pageSize, users.length),
              total: users.length,
            })}
          </span>
          <div className="user-table__page-btns">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{t('common.previous')}</button>
            <span>{page} / {totalPages}</span>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>{t('common.next')}</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserTable;
