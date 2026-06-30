const IMPORT_HEADERS = [
  'FirstName',
  'LastName',
  'Email',
  'EmployeeCode',
  'Role',
  'ManagerEmployeeCode',
  'DepartmentCode',
  'JobTitle',
  'Phone',
  'InitialPassword',
];

export const EMPLOYEE_IMPORT_TEMPLATE_CSV = `${IMPORT_HEADERS.join(',')}\nAnkush,Biswas,Ankush.Biswas@nmrk.com,NWM-MGR-001,manager,,TECH,Engineering Manager,+91 98765 44001,Manager@123\nNiraj,Kumar,niraj.kumar@nmrk.com,NWM-EMP-001,employee,NWM-MGR-001,TECH,Software Engineer,+91 98765 44002,Employee@123`;

function normalizeHeader(header) {
  return header.trim().toLowerCase().replace(/[\s_-]+/g, '');
}

const HEADER_MAP = {
  firstname: 'firstName',
  lastname: 'lastName',
  email: 'email',
  employeecode: 'employeeCode',
  role: 'roleCode',
  rolecode: 'roleCode',
  manageremployeecode: 'managerEmployeeCode',
  managercode: 'managerEmployeeCode',
  departmentcode: 'departmentCode',
  department: 'departmentCode',
  jobtitle: 'jobTitle',
  phone: 'phone',
  initialpassword: 'initialPassword',
  password: 'initialPassword',
};

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}

export function parseEmployeeImportCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('Import file must include a header row and at least one employee row.');
  }

  const headers = parseCsvLine(lines[0]).map(normalizeHeader);
  const rows = [];

  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const values = parseCsvLine(lines[lineIndex]);
    const row = {};

    headers.forEach((header, index) => {
      const key = HEADER_MAP[header];
      if (key) {
        row[key] = values[index]?.trim() ?? '';
      }
    });

    if (Object.keys(row).length > 0) {
      rows.push({
        firstName: row.firstName ?? '',
        lastName: row.lastName ?? '',
        email: row.email ?? '',
        employeeCode: row.employeeCode ?? '',
        roleCode: (row.roleCode ?? 'employee').toLowerCase(),
        managerEmployeeCode: row.managerEmployeeCode || null,
        departmentCode: (row.departmentCode || 'TECH').toUpperCase(),
        jobTitle: row.jobTitle || null,
        phone: row.phone || null,
        initialPassword: row.initialPassword || null,
      });
    }
  }

  return rows;
}

export function downloadEmployeeImportTemplate() {
  const blob = new Blob([EMPLOYEE_IMPORT_TEMPLATE_CSV], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'employee-import-template.csv';
  link.click();
  URL.revokeObjectURL(url);
}
