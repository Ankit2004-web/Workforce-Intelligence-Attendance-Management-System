import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader, FilterPanel, EmployeeTable, DepartmentBadge } from '../../components';
import ExportIcon from '../../components/ExportIcon';
import {
  EMPLOYMENT_STATUSES,
  getDepartmentColor,
  EMPLOYMENT_TYPE_KEYS,
} from '../../constants/employeeConstants';
import { fetchEmployees, importEmployees, invalidateEmployeeListCache, EMPLOYEES_UPDATED_EVENT } from '../../services/employeeService';
import { getErrorMessage } from '../../services/apiUtils';
import { ROUTES } from '../../routes/routeConfig';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { useTranslation } from '../../context/LanguageContext';
import { parseEmployeeImportCsv, downloadEmployeeImportTemplate } from '../../utils/employeeImport';
import './employee-shared.css';
import './EmployeeListPage.css';

const ROLE_KEYS = {
  employee: 'enum.role.employee',
  manager: 'enum.role.manager',
  hr: 'enum.role.hr',
  admin: 'enum.role.admin',
};

const DEPT_KEYS = {
  Technology: 'enum.dept.technology',
  IT: 'enum.dept.it',
  Graphics: 'enum.dept.graphics',
  Engineering: 'enum.dept.engineering',
  Sales: 'enum.dept.sales',
  Marketing: 'enum.dept.marketing',
  Operations: 'enum.dept.operations',
  HR: 'enum.dept.hr',
  Finance: 'enum.dept.finance',
};

const STATUS_KEYS = {
  Active: 'enum.status.active',
  Inactive: 'enum.status.inactive',
  'On Leave': 'enum.status.onLeave',
  Probation: 'enum.status.probation',
  Terminated: 'enum.status.terminated',
};

function EmployeeListPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isEmployee, roleCode } = useRoleAccess();
  const { t } = useTranslation();
  const [employees, setEmployees] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [sortKey, setSortKey] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [importOpen, setImportOpen] = useState(false);
  const [importFileName, setImportFileName] = useState('');
  const [importRows, setImportRows] = useState([]);
  const [importLoading, setImportLoading] = useState(false);
  const [importMessage, setImportMessage] = useState('');
  const [importError, setImportError] = useState('');
  const canImport = roleCode === 'hr' || roleCode === 'admin';

  const loadEmployees = async () => {
    setLoading(true);
    setError('');
    try {
      invalidateEmployeeListCache();
      const result = await fetchEmployees(1, 200);
      setEmployees(result.items ?? []);
      setTotalCount(result.totalCount ?? result.items?.length ?? 0);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load employees.'));
    } finally {
      setLoading(false);
    }
  };

  const tableColumns = useMemo(
    () => [
      { key: 'employeeCode', label: t('table.employeeCode'), sortable: true, width: '120px' },
      {
        key: 'name',
        label: t('table.name'),
        sortable: true,
        render: (row) => (
          <div className="emp-list-name">
            <span className="emp-list-name__text">{row.name}</span>
          </div>
        ),
      },
      {
        key: 'department',
        label: t('filter.department'),
        sortable: true,
        render: (row) => (
          <DepartmentBadge department={row.department} variant={getDepartmentColor(row.department)} />
        ),
      },
      { key: 'manager', label: t('table.manager'), sortable: true },
      {
        key: 'portalRoleCode',
        label: t('table.portalRole'),
        sortable: true,
        render: (row) => t(ROLE_KEYS[row.portalRoleCode] ?? row.portalRoleCode ?? '—', row.portalRoleCode ?? '—'),
      },
      { key: 'email', label: t('table.email'), sortable: true },
      {
        key: 'employmentType',
        label: t('table.employmentType'),
        sortable: true,
        render: (row) => t(EMPLOYMENT_TYPE_KEYS[row.employmentType] ?? row.employmentType, row.employmentType),
      },
      { key: 'workingShift', label: t('employee.workingShift'), sortable: true },
      { key: 'status', label: t('filter.status'), sortable: true },
    ],
    [t],
  );

  useEffect(() => {
    setSearch(searchParams.get('q') ?? '');
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      if (!cancelled) loadEmployees();
    };
    refresh();
    window.addEventListener(EMPLOYEES_UPDATED_EVENT, refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(EMPLOYEES_UPDATED_EVENT, refresh);
    };
  }, []);

  const handleImportFileChange = async (event) => {
    const file = event.target.files?.[0];
    setImportMessage('');
    setImportError('');
    setImportRows([]);
    setImportFileName('');

    if (!file) return;

    try {
      const text = await file.text();
      const rows = parseEmployeeImportCsv(text);
      setImportRows(rows);
      setImportFileName(file.name);
    } catch (err) {
      setImportError(err.message || t('employee.importError'));
    } finally {
      event.target.value = '';
    }
  };

  const handleImportSubmit = async () => {
    if (importRows.length === 0) return;

    setImportLoading(true);
    setImportMessage('');
    setImportError('');

    try {
      const result = await importEmployees(importRows);
      setImportMessage(
        t('employee.importSuccess', {
          created: result.created ?? 0,
          updated: result.updated ?? 0,
          failed: result.failed ?? 0,
        }),
      );
      if (Array.isArray(result.errors) && result.errors.length > 0) {
        setImportError(result.errors.slice(0, 5).join(' '));
      }
      await loadEmployees();
    } catch (err) {
      setImportError(getErrorMessage(err, t('employee.importError')));
    } finally {
      setImportLoading(false);
    }
  };

  const departmentChoices = useMemo(() => {
    const names = [...new Set(employees.map((employee) => employee.department).filter(Boolean))];
    return names.sort((a, b) => a.localeCompare(b));
  }, [employees]);

  const filteredData = useMemo(() => {
    let result = [...employees];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.employeeCode.toLowerCase().includes(q) ||
          (e.manager || '').toLowerCase().includes(q),
      );
    }

    if (department) result = result.filter((e) => e.department === department);
    if (status) result = result.filter((e) => e.status === status);

    result.sort((a, b) => {
      const aVal = (a[sortKey] || '').toString().toLowerCase();
      const bVal = (b[sortKey] || '').toString().toLowerCase();
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [employees, search, department, status, sortKey, sortDirection]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  return (
    <div className="emp-page employee-list-page">
      <PageHeader
        title={t('employee.title')}
        subtitle={t('employee.count', { count: totalCount })}
        actions={
          !isEmployee && (
            <div className="employee-list-page__actions">
              {canImport && (
                <button
                  type="button"
                  className="emp-btn emp-btn--secondary"
                  onClick={() => {
                    setImportOpen(true);
                    setImportMessage('');
                    setImportError('');
                    setImportRows([]);
                    setImportFileName('');
                  }}
                >
                  {t('employee.import')}
                </button>
              )}
              <button
                type="button"
                className="emp-btn emp-btn--primary"
                onClick={() => navigate(ROUTES.EMPLOYEE_ADD)}
              >
                {t('employee.addEmployee')}
              </button>
            </div>
          )
        }
      />

      {error && (
        <div className="auth-alert auth-alert--error" role="alert">{error}</div>
      )}

      <FilterPanel
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t('employee.searchPlaceholder')}
        filters={[
          {
            id: 'department',
            label: t('filter.department'),
            value: department,
            onChange: setDepartment,
            options: [
              { value: '', label: t('filter.allDepartments') },
              ...departmentChoices.map((d) => ({ value: d, label: t(DEPT_KEYS[d] ?? d, d) })),
            ],
          },
          {
            id: 'status',
            label: t('filter.status'),
            value: status,
            onChange: setStatus,
            options: [
              { value: '', label: t('filter.allStatuses') },
              ...EMPLOYMENT_STATUSES.map((s) => ({ value: s, label: t(STATUS_KEYS[s] ?? s, s) })),
            ],
          },
        ]}
        onReset={() => {
          setSearch('');
          setDepartment('');
          setStatus('');
        }}
        actions={
          <button type="button" className="emp-btn emp-btn--secondary emp-btn--icon">
            <ExportIcon />
            {t('employee.export')}
          </button>
        }
      />

      {loading ? (
        <p className="emp-loading">{t('employee.loading')}</p>
      ) : (
        <EmployeeTable
          columns={tableColumns}
          data={filteredData}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          onView={(row) => navigate(`${ROUTES.EMPLOYEES}/${row.id}`)}
          onEdit={!isEmployee ? (row) => navigate(`${ROUTES.EMPLOYEE_EDIT}/${row.id}`) : undefined}
        />
      )}

      {importOpen && (
        <div className="employee-list-page__import-backdrop" role="presentation" onClick={() => setImportOpen(false)}>
          <div
            className="employee-list-page__import-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-import-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="employee-import-title">{t('employee.importTitle')}</h2>
            <p>{t('employee.importHint')}</p>
            <button type="button" className="emp-btn emp-btn--link" onClick={downloadEmployeeImportTemplate}>
              {t('employee.importTemplate')}
            </button>
            <div className="employee-list-page__import-file">
              <label htmlFor="employee-import-file" className="emp-btn emp-btn--secondary">
                {t('employee.importChooseFile')}
              </label>
              <input
                id="employee-import-file"
                type="file"
                accept=".csv,text/csv"
                hidden
                onChange={handleImportFileChange}
              />
              {importFileName && (
                <span className="employee-list-page__import-filename">
                  {importFileName} ({importRows.length} rows)
                </span>
              )}
            </div>
            {importError && <div className="auth-alert auth-alert--error" role="alert">{importError}</div>}
            {importMessage && <div className="auth-alert auth-alert--success" role="status">{importMessage}</div>}
            <div className="employee-list-page__import-actions">
              <button type="button" className="emp-btn emp-btn--secondary" onClick={() => setImportOpen(false)}>
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="emp-btn emp-btn--primary"
                disabled={importLoading || importRows.length === 0}
                onClick={handleImportSubmit}
              >
                {importLoading ? t('employee.loading') : t('employee.importSubmit')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeListPage;
