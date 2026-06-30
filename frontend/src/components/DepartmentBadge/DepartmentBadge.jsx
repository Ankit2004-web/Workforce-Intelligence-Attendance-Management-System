import './DepartmentBadge.css';

const variantMap = {
  primary: 'dept-badge--primary',
  success: 'dept-badge--success',
  accent: 'dept-badge--accent',
  warning: 'dept-badge--warning',
  danger: 'dept-badge--danger',
  neutral: 'dept-badge--neutral',
};

function DepartmentBadge({ department, variant = 'primary' }) {
  return (
    <span className={`dept-badge ${variantMap[variant] || variantMap.neutral}`}>
      {department}
    </span>
  );
}

export default DepartmentBadge;
