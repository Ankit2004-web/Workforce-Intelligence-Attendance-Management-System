import { useState, useMemo, useEffect } from 'react';
import { PageHeader, FilterPanel } from '../../components';
import LeaveHistoryTable from '../../components/LeaveHistoryTable';
import { fetchLeaveRequests, fetchAllLeaveRequests } from '../../services/leaveService';
import { getErrorMessage } from '../../services/apiUtils';
import { useEmployeeLink } from '../../hooks/useCurrentEmployee';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import EmployeeLinkNotice from '../../components/EmployeeLinkNotice';
import { useTranslation } from '../../context/LanguageContext';
import LeaveNav from './LeaveNav';
import './leave-shared.css';
import './LeaveHistoryPage.css';

const LEAVE_STATUSES = ['Pending', 'Approved', 'Rejected', 'Cancelled', 'Escalated'];

const LEAVE_STATUS_KEYS = {
  Pending: 'enum.leave.pending',
  Approved: 'enum.leave.approved',
  Rejected: 'enum.leave.rejected',
  Cancelled: 'enum.leave.cancelled',
  Escalated: 'enum.leave.escalated',
};

function LeaveHistoryPage() {
  const { t } = useTranslation();
  const { isEmployee } = useRoleAccess();
  const { hasEmployeeLink, employeePublicId } = useEmployeeLink();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [leaveType, setLeaveType] = useState('');
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortKey, setSortKey] = useState('appliedDate');
  const [sortDirection, setSortDirection] = useState('desc');

  const columns = useMemo(() => {
    const cols = [];
    if (!isEmployee) {
      cols.push({
        key: 'employeeName',
        label: t('table.employeeName'),
        sortable: true,
        width: '160px',
      });
    }
    cols.push(
      { key: 'id', label: t('table.requestId'), sortable: true, width: '130px' },
      { key: 'leaveType', label: t('leave.leaveType'), sortable: true },
      { key: 'fromDate', label: t('leave.fromDate'), sortable: true },
      { key: 'toDate', label: t('leave.toDate'), sortable: true },
      { key: 'days', label: t('table.days'), sortable: true, width: '70px' },
      { key: 'status', label: t('filter.status'), sortable: true },
      { key: 'appliedDate', label: t('table.appliedDate'), sortable: true },
    );
    return cols;
  }, [t, isEmployee]);

  useEffect(() => {
    let cancelled = false;

    async function loadRecords() {
      setLoading(true);
      try {
        let requests;
        if (isEmployee) {
          if (!employeePublicId) {
            if (!cancelled) {
              setRecords([]);
              setError('');
            }
            return;
          }
          requests = await fetchLeaveRequests(employeePublicId);
        } else {
          requests = await fetchAllLeaveRequests();
        }
        if (!cancelled) {
          setRecords(requests);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setRecords([]);
          setError(getErrorMessage(err, t('leave.loadHistoryError')));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRecords();
    return () => {
      cancelled = true;
    };
  }, [employeePublicId, isEmployee, t]);

  const leaveTypeOptions = useMemo(() => {
    const types = new Set(records.map((record) => record.leaveType).filter(Boolean));
    return [...types].sort();
  }, [records]);

  const filteredData = useMemo(() => {
    let result = [...records];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (record) =>
          (record.employeeName ?? '').toLowerCase().includes(q) ||
          record.id.toLowerCase().includes(q) ||
          record.leaveType.toLowerCase().includes(q) ||
          record.status.toLowerCase().includes(q) ||
          record.reason?.toLowerCase().includes(q),
      );
    }

    if (leaveType) result = result.filter((record) => record.leaveType === leaveType);
    if (status) result = result.filter((record) => record.status === status);
    if (dateFrom) result = result.filter((record) => record.fromDate >= dateFrom);
    if (dateTo) result = result.filter((record) => record.toDate <= dateTo);

    result.sort((a, b) => {
      const aVal = (a[sortKey] ?? '').toString().toLowerCase();
      const bVal = (b[sortKey] ?? '').toString().toLowerCase();
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [records, search, leaveType, status, dateFrom, dateTo, sortKey, sortDirection]);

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
    setLeaveType('');
    setStatus('');
    setDateFrom('');
    setDateTo('');
  };

  const exportCsv = () => {
    const headers = [];
    if (!isEmployee) headers.push(t('table.employeeName'));
    headers.push(
      t('table.requestId'),
      t('leave.leaveType'),
      t('leave.fromDate'),
      t('leave.toDate'),
      t('table.days'),
      t('filter.status'),
      t('table.appliedDate'),
    );
    const csv = [
      headers.join(','),
      ...filteredData.map((record) => {
        const row = [];
        if (!isEmployee) row.push(record.employeeName ?? '');
        row.push(
          record.id,
          record.leaveType,
          record.fromDate,
          record.toDate,
          record.days,
          record.status,
          record.appliedDate,
        );
        return row.join(',');
      }),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'leave-history.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    const content = filteredData
      .map((record) => {
        const prefix = !isEmployee ? `${record.employeeName ?? '—'} | ` : '';
        return `${prefix}${record.id} | ${record.leaveType} | ${record.fromDate} - ${record.toDate} | ${record.status}`;
      })
      .join('\n');
    const blob = new Blob(
      [`${t('leave.exportReportTitle')}\n${'='.repeat(40)}\n\n${content}`],
      { type: 'text/plain' },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'leave-history.txt';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="leave-page leave-history-page">
      <PageHeader
        title={t('leave.historyTitle')}
        subtitle={
          isEmployee
            ? t('leave.historySubtitle')
            : t('leave.historySubtitleAll')
        }
        actions={
          <>
            <button type="button" className="leave-btn leave-btn--secondary" onClick={exportCsv}>
              {t('leave.exportExcel')}
            </button>
            <button type="button" className="leave-btn leave-btn--secondary" onClick={exportPdf}>
              {t('leave.exportPdf')}
            </button>
          </>
        }
      />

      <LeaveNav />

      {isEmployee && !hasEmployeeLink && <EmployeeLinkNotice />}

      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          {error}
        </div>
      )}

      <FilterPanel onReset={handleReset}>
        <div className="leave-filters">
          <div className="leave-filter-field leave-filter-field--search">
            <label htmlFor="leave-search" className="leave-filter-label">
              {t('common.search')}
            </label>
            <input
              id="leave-search"
              type="search"
              className="leave-filter-input"
              placeholder={t('common.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="leave-filter-field">
            <label htmlFor="leave-type-filter" className="leave-filter-label">
              {t('filter.leaveType')}
            </label>
            <select
              id="leave-type-filter"
              className="leave-filter-select"
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
            >
              <option value="">{t('filter.allTypes')}</option>
              {leaveTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div className="leave-filter-field">
            <label htmlFor="leave-status-filter" className="leave-filter-label">
              {t('filter.status')}
            </label>
            <select
              id="leave-status-filter"
              className="leave-filter-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">{t('filter.allStatuses')}</option>
              {LEAVE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {t(LEAVE_STATUS_KEYS[item] ?? item, item)}
                </option>
              ))}
            </select>
          </div>
          <div className="leave-filter-field">
            <label htmlFor="leave-from" className="leave-filter-label">
              {t('filter.dateFrom')}
            </label>
            <input
              id="leave-from"
              type="date"
              className="leave-filter-input"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="leave-filter-field">
            <label htmlFor="leave-to" className="leave-filter-label">
              {t('filter.dateTo')}
            </label>
            <input
              id="leave-to"
              type="date"
              className="leave-filter-input"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>
      </FilterPanel>

      <div className="leave-history-page__table">
        {loading ? (
          <p>{t('leave.loadingHistory')}</p>
        ) : (
          <LeaveHistoryTable
            columns={columns}
            data={filteredData}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={handleSort}
            emptyMessage={t('leave.noRecords')}
          />
        )}
      </div>
    </div>
  );
}

export default LeaveHistoryPage;
