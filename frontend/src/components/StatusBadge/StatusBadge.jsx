import './StatusBadge.css';

const variantMap = {
  success: 'status-badge--success',
  warning: 'status-badge--warning',
  danger: 'status-badge--danger',
  accent: 'status-badge--accent',
  primary: 'status-badge--primary',
  neutral: 'status-badge--neutral',
};

function StatusBadge({ label, variant = 'neutral' }) {
  const className = `status-badge ${variantMap[variant] || variantMap.neutral}`;

  return <span className={className}>{label}</span>;
}

export default StatusBadge;
