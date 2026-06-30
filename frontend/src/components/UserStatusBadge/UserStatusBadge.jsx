import { useTranslation } from '../../context/LanguageContext';
import './UserStatusBadge.css';

const STATUS_KEYS = {
  active: 'enum.status.active',
  inactive: 'enum.status.inactive',
  locked: 'enum.status.locked',
};

const STATUS_CLASS = {
  active: 'user-status-badge--active',
  inactive: 'user-status-badge--inactive',
  locked: 'user-status-badge--locked',
};

function UserStatusBadge({ status }) {
  const { t } = useTranslation();
  const config = STATUS_KEYS[status] ? status : 'inactive';

  return (
    <span className={`user-status-badge ${STATUS_CLASS[config]}`}>
      <span className="user-status-badge__dot" aria-hidden="true" />
      {t(STATUS_KEYS[config])}
    </span>
  );
}

export default UserStatusBadge;
