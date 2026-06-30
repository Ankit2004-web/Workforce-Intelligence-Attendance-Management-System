import { useState, useMemo, useEffect } from 'react';
import { PageHeader, FilterPanel } from '../../components';
import AttendanceTable from '../../components/AttendanceTable';
import {
  fetchAttendanceHistory,
  fetchAllAttendanceHistory,
} from '../../services/attendanceService';
import { fetchEmployees } from '../../services/employeeService';
import { ATTENDANCE_STATUSES, ATTENDANCE_SOURCES } from '../../services/mockAttendanceData';
import { getErrorMessage, toDateOnlyString } from '../../services/apiUtils';
import {
  useEmployeeLink,
} from '../../hooks/useCurrentEmployee';
import EmployeeLinkNotice from '../../components/EmployeeLinkNotice';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { useTranslation } from '../../context/LanguageContext';
import AttendanceNav from './AttendanceNav';
import './attendance-shared.css';
import './AttendanceHistoryPage.css';

const ATTENDANCE_STATUS_KEYS = {
  Present: 'enum.attendance.present',
  Late: 'enum.attendance.late',
  Absent: 'enum.attendance.absent',
  'Half Day': 'enum.attendance.halfDay',
  'On Leave': 'enum.attendance.onLeave',
};

const ATTENDANCE_SOURCE_KEYS = {
  'Web Portal': 'enum.attendanceSource.web',
  'Mobile App': 'enum.attendanceSource.mobile',
  Biometric: 'enum.attendanceSource.biometric',
  'Manual Entry': 'enum.attendanceSource.manual',
};

function defaultDateFrom() {
  const date = new Date();
  date.setDate(date.getDate() - 365);
  return toDateOnlyString(date);
}

function AttendanceHistoryPage() {
  const { isEmployee } = useRoleAccess();
  const { hasEmployeeLink, employeePublicId } = useEmployeeLink();
  const { t } = useTranslation();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState(() => defaultDateFrom());
  const [dateTo, setDateTo] = useState(() => toDateOnlyString());
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [sortKey, setSortKey] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');

  const columns = useMemo(
    () => [
      { key: 'employeeName', label: t('table.employeeName'), sortable: true, width: '160px' },
      { key: 'date', label: t('table.date'), sortable: true, width: '110px' },
      { key: 'checkIn', label: t('table.checkIn'), sortable: true },
      { key: 'checkOut', label: t('table.checkOut'), sortable: true },
      { key: 'workHours', label: t('table.workHours'), sortable: true },
      { key: 'breakHours', label: t('table.breakHours'), sortable: true },
      { key: 'status', label: t('filter.status'), sortable: true },
      { key: 'source', label: t('filter.source'), sortable: true },
    ],
    [t],
  );

  useEffect(() => {
    if (isEmployee) return undefined;

    let cancelled = false;
    (async () => {
      try {
        const result = await fetchEmployees(1, 100);
        if (!cancelled) setEmployees(result.items ?? []);
      } catch {
        if (!cancelled) setEmployees([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isEmployee]);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      try {
        const from = dateFrom || defaultDateFrom();
        const to = dateTo || toDateOnlyString();
        let history;

        if (isEmployee) {
          if (!employeePublicId) {
            if (!cancelled) {
              setRecords([]);
              setError('');
            }
            return;
          }
          history = await fetchAttendanceHistory(employeePublicId, from, to);
        } else {
          history = await fetchAllAttendanceHistory(from, to, employeeFilter || null);
        }

        if (!cancelled) {
          setRecords(history);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setRecords([]);
          setError(getErrorMessage(err, t('attendance.loadHistoryError')));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [dateFrom, dateTo, employeeFilter, isEmployee, employeePublicId, t]);

  const filteredData = useMemo(() => {
    let result = [...records];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (record) =>
          (record.employeeName ?? '').toLowerCase().includes(q) ||
          String(record.date).includes(q) ||
          String(record.status ?? '').toLowerCase().includes(q) ||
          String(record.source ?? '').toLowerCase().includes(q),
      );
    }

    if (status) result = result.filter((record) => record.status === status);
    if (source) result = result.filter((record) => record.source === source);

    result.sort((a, b) => {
      const aVal = (a[sortKey] || '').toString().toLowerCase();
      const bVal = (b[sortKey] || '').toString().toLowerCase();
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [records, search, status, source, sortKey, sortDirection]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDirection((direction) => (direction === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const handleReset = () => {
    setSearch('');
    setEmployeeFilter('');
    setDateFrom(defaultDateFrom());
    setDateTo(toDateOnlyString());
    setStatus('');
    setSource('');
  };

  const exportCsv = () => {
    const csv = [
      [
        t('table.employeeName'),
        t('table.date'),
        t('table.checkIn'),
        t('table.checkOut'),
        t('table.workHours'),
        t('table.breakHours'),
        t('filter.status'),
        t('filter.source'),
      ].join(','),
      ...filteredData.map((record) =>
        [
          record.employeeName,
          record.date,
          record.checkIn,
          record.checkOut,
          record.workHours,
          record.breakHours,
          record.status,
          record.source,
        ].join(','),
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'attendance-history.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    const content = filteredData
      .map((record) =>
        `${record.employeeName} | ${record.date} | ${record.checkIn} - ${record.checkOut} | ${record.status}`,
      )
      .join('\n');
    const blob = new Blob(
      [`${t('attendance.exportReportTitle')}\n${'='.repeat(40)}\n\n${content}`],
      { type: 'text/plain' },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'attendance-history.txt';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="att-page attendance-history-page">
      <PageHeader
        title={t('attendance.historyTitle')}
        subtitle={
          isEmployee
            ? t('attendance.historySubtitleSelf')
            : t('attendance.historySubtitleAll')
        }
        actions={
          <>
            <button type="button" className="att-btn att-btn--secondary" onClick={exportCsv}>
              {t('attendance.exportExcel')}
            </button>
            <button type="button" className="att-btn att-btn--secondary" onClick={exportPdf}>
              {t('attendance.exportPdf')}
            </button>
          </>
        }
      />

      <AttendanceNav />

      {isEmployee && !hasEmployeeLink && <EmployeeLinkNotice />}

      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          {error}
        </div>
      )}

      <FilterPanel onReset={handleReset}>
        <div className="att-filters">
          {!isEmployee && (
            <div className="att-filter-field">
              <label htmlFor="att-employee" className="att-filter-label">
                {t('filter.employee')}
              </label>
              <select
                id="att-employee"
                className="att-filter-select"
                value={employeeFilter}
                onChange={(e) => setEmployeeFilter(e.target.value)}
              >
                <option value="">{t('filter.allEmployees')}</option>
                {employees.map((employee) => (
                  <option key={employee.publicId} value={employee.publicId}>
                    {employee.name} ({employee.employeeCode})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="att-filter-field att-filter-field--search">
            <label htmlFor="att-search" className="att-filter-label">
              {t('common.search')}
            </label>
            <input
              id="att-search"
              type="search"
              className="att-filter-input"
              placeholder={t('common.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="att-filter-field">
            <label htmlFor="att-from" className="att-filter-label">
              {t('filter.dateFrom')}
            </label>
            <input
              id="att-from"
              type="date"
              className="att-filter-input"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="att-filter-field">
            <label htmlFor="att-to" className="att-filter-label">
              {t('filter.dateTo')}
            </label>
            <input
              id="att-to"
              type="date"
              className="att-filter-input"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          <div className="att-filter-field">
            <label htmlFor="att-status" className="att-filter-label">
              {t('filter.status')}
            </label>
            <select
              id="att-status"
              className="att-filter-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">{t('filter.allStatuses')}</option>
              {ATTENDANCE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {t(ATTENDANCE_STATUS_KEYS[item] ?? item, item)}
                </option>
              ))}
            </select>
          </div>
          <div className="att-filter-field">
            <label htmlFor="att-source" className="att-filter-label">
              {t('filter.source')}
            </label>
            <select
              id="att-source"
              className="att-filter-select"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              <option value="">{t('filter.allSources')}</option>
              {ATTENDANCE_SOURCES.map((item) => (
                <option key={item} value={item}>
                  {t(ATTENDANCE_SOURCE_KEYS[item] ?? item, item)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </FilterPanel>

      <div className="attendance-history-page__table">
        {loading ? (
          <p>{t('attendance.loadingHistory')}</p>
        ) : (
          <AttendanceTable
            columns={columns}
            data={filteredData}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={handleSort}
            emptyMessage={t('attendance.noRecords')}
          />
        )}
      </div>
    </div>
  );
}

export default AttendanceHistoryPage;
