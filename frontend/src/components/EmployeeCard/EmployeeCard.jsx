import StatusBadge from '../StatusBadge';
import DepartmentBadge from '../DepartmentBadge';
import ProfileAvatar from '../ProfileAvatar/ProfileAvatar';
import { getStatusVariant, getDepartmentColor } from '../../constants/employeeConstants';
import './EmployeeCard.css';

function EmployeeCard({ employee, profilePictureUrl }) {
  if (!employee) return null;

  return (
    <div className="employee-card">
      <ProfileAvatar
        name={employee.name}
        firstName={employee.firstName}
        lastName={employee.lastName}
        imageUrl={profilePictureUrl}
        size="lg"
        className="employee-card__avatar"
      />
      <div className="employee-card__info">
        <div className="employee-card__top">
          <h2 className="employee-card__name">{employee.name}</h2>
          <StatusBadge label={employee.status} variant={getStatusVariant(employee.status)} />
        </div>
        <div className="employee-card__meta">
          <span className="employee-card__code">{employee.employeeCode}</span>
          <span className="employee-card__dot">·</span>
          <DepartmentBadge
            department={employee.department}
            variant={getDepartmentColor(employee.department)}
          />
        </div>
        <p className="employee-card__email">{employee.email}</p>
        {(employee.employmentType || employee.workingShift) && (
          <p className="employee-card__schedule">
            {[employee.employmentType, employee.workingShift].filter(Boolean).join(' · ')}
          </p>
        )}
      </div>
    </div>
  );
}

export default EmployeeCard;
