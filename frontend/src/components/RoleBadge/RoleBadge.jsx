import { useTranslation } from '../../context/LanguageContext';
import './RoleBadge.css';

const ROLE_VARIANTS = {
  Employee: 'employee',
  Manager: 'manager',
  HR: 'hr',
  Admin: 'admin',
  'System Admin': 'admin',
  Administrator: 'admin',
};

const ROLE_KEYS = {
  Employee: 'enum.role.employee',
  Manager: 'enum.role.manager',
  HR: 'enum.role.hr',
  Admin: 'enum.role.admin',
  'System Admin': 'enum.role.admin',
  Administrator: 'enum.role.admin',
  employee: 'enum.role.employee',
  manager: 'enum.role.manager',
  hr: 'enum.role.hr',
  admin: 'enum.role.admin',
};

function RoleBadge({ role, size = 'md' }) {
  const { t } = useTranslation();
  const variant = ROLE_VARIANTS[role] || 'employee';
  const labelKey = ROLE_KEYS[role];

  return (
    <span className={`role-badge role-badge--${variant} role-badge--${size}`}>
      {labelKey ? t(labelKey) : role}
    </span>
  );
}

export default RoleBadge;
