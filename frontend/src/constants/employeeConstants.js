export const DEPARTMENTS = [

  'Technology',

  'Graphics',

  'Sales',

  'Marketing',

  'Operations',

  'HR',

  'Finance',

];



export const EMPLOYMENT_STATUSES = ['Active', 'Inactive', 'On Leave', 'Probation', 'Terminated'];



/** Office employment categories: Intern, Full-Time Employee, Contractor */

export const EMPLOYMENT_TYPES = ['Intern', 'Full-Time', 'Contractor'];



export const EMPLOYMENT_TYPE_KEYS = {

  Intern: 'enum.employmentType.intern',

  'Full-Time': 'enum.employmentType.fullTime',

  Contractor: 'enum.employmentType.contractor',

  // Legacy values (display as Contractor after migration)

  'Part-Time': 'enum.employmentType.contractor',

  Contract: 'enum.employmentType.contractor',

  Consultant: 'enum.employmentType.contractor',

};



export const DEPARTMENT_DEFAULT_SHIFTS = {

  Technology: 'General Shift (Technology) (12:00 PM - 9:00 PM)',

  Graphics: 'General Shift (Graphics) (3:00 PM - 10:00 PM)',

  // Legacy department names (existing records before migration)

  IT: 'General Shift (Technology) (12:00 PM - 9:00 PM)',

  Engineering: 'General Shift (Technology) (12:00 PM - 9:00 PM)',

};



export function getDefaultWorkingShift(department) {

  return DEPARTMENT_DEFAULT_SHIFTS[department] ?? 'General Shift (10:00 AM - 7:00 PM)';

}



export function getDepartmentColor(department) {

  const colors = {

    Technology: 'primary',

    IT: 'primary',

    Engineering: 'accent',

    Graphics: 'warning',

    Sales: 'success',

    Marketing: 'info',

    Operations: 'neutral',

    HR: 'primary',

    Finance: 'accent',

  };

  return colors[department] ?? 'neutral';

}



export function getStatusVariant(status) {

  const map = {

    Active: 'success',

    Inactive: 'neutral',

    'On Leave': 'warning',

    Probation: 'info',

    Terminated: 'danger',

  };

  return map[status] ?? 'neutral';

}

