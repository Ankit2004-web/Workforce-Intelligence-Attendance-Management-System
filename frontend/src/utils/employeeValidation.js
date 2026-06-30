import { validateEmail, validateRequired } from './validation';
import { getDefaultWorkingShift } from '../constants/employeeConstants';

export function validateEmployeeForm(form, t) {
  const errors = {};

  errors.firstName = validateRequired(form.firstName, 'validation.firstNameRequired', t);
  errors.lastName = validateRequired(form.lastName, 'validation.lastNameRequired', t);
  errors.email = validateEmail(form.email, t);
  errors.phone = validateRequired(form.phone, 'validation.phoneRequired', t);
  errors.employeeCode = validateRequired(form.employeeCode, 'validation.employeeCodeRequired', t);
  errors.department = validateRequired(form.department, 'validation.departmentRequired', t);
  errors.joiningDate = validateRequired(form.joiningDate, 'validation.joiningDateRequired', t);
  errors.status = validateRequired(form.status, 'validation.employmentStatusRequired', t);
  errors.employmentType = validateRequired(form.employmentType, 'validation.employmentTypeRequired', t);
  errors.workingShift = validateRequired(form.workingShift, 'validation.workingShiftRequired', t);

  const cleaned = {};
  Object.entries(errors).forEach(([key, val]) => {
    if (val) cleaned[key] = val;
  });
  return cleaned;
}

export { getDefaultWorkingShift };

export function getEmptyEmployeeForm() {
  return {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    employeeCode: '',
    department: '',
    manager: '',
    managerPublicId: '',
    joiningDate: '',
    status: 'Active',
    employmentType: 'Full-Time',
    workingShift: 'General Shift (10:00 AM – 07:00 PM)',
    jobTitle: '',
    gender: '',
    locationPublicId: '',
    workingShiftTemplatePublicId: '',
  };
}

export function employeeToForm(employee) {
  if (!employee) return getEmptyEmployeeForm();
  return {
    firstName: employee.firstName || '',
    lastName: employee.lastName || '',
    email: employee.email || '',
    phone: employee.phone || '',
    employeeCode: employee.employeeCode || '',
    department: employee.department || '',
    manager: employee.manager || '',
    managerPublicId: employee.managerPublicId || '',
    joiningDate: employee.joiningDate || '',
    status: employee.status || 'Active',
    employmentType: employee.employmentType || 'Full-Time',
    workingShift: employee.workingShift || getDefaultWorkingShift(employee.department),
    jobTitle: employee.jobTitle || '',
    gender: employee.gender || '',
    locationPublicId: employee.locationPublicId || '',
    workingShiftTemplatePublicId: employee.workingShiftTemplatePublicId || '',
  };
}
