import { useTranslation } from '../../context/LanguageContext';
import './RoleCard.css';

function RoleCard({ role, selected, onSelect, onEdit, onDelete }) {
  const { t } = useTranslation();
  const roleName = role.nameKey ? t(role.nameKey) : role.name;

  return (
    <article
      className={`role-card ${selected ? 'role-card--selected' : ''}`}
      onClick={() => onSelect?.(role)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect?.(role)}
      role="button"
      tabIndex={0}
    >
      <div className="role-card__accent" style={{ backgroundColor: role.color }} />
      <div className="role-card__body">
        <div className="role-card__header">
          <h3 className="role-card__name">{roleName}</h3>
          {role.isSystem && <span className="role-card__system-badge">{t('userMgmt.systemBadge')}</span>}
        </div>
        <p className="role-card__desc">{role.description}</p>
        <div className="role-card__footer">
          <span className="role-card__count">
            {t('userMgmt.usersCount', { count: role.userCount })}
          </span>
          <div className="role-card__actions" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="role-card__action" onClick={() => onEdit?.(role)}>{t('common.edit')}</button>
            {!role.isSystem && (
              <button type="button" className="role-card__action role-card__action--danger" onClick={() => onDelete?.(role)}>{t('common.delete')}</button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default RoleCard;
