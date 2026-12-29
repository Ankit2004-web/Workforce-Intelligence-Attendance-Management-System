import { useEffect, useState, useMemo } from 'react';
import StatusBadge from '../StatusBadge';
import { getStatusVariant } from '../../constants/employeeConstants';
import { useTranslation } from '../../context/LanguageContext';
import './EmployeeTable.css';

const STATUS_KEYS = {
  Active: 'enum.status.active',
  Inactive: 'enum.status.inactive',
  'On Leave': 'enum.status.onLeave',
  Probation: 'enum.status.probation',
  Terminated: 'enum.status.terminated',
};

function SortIcon({ direction }) {
  return (
    <svg
      className={`employee-table__sort-icon ${direction ? 'employee-table__sort-icon--active' : ''}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      {direction === 'asc' ? (
        <polyline points="18 15 12 9 6 15" />
      ) : direction === 'desc' ? (
        <polyline points="6 9 12 15 18 9" />
      ) : (
        <>
          <polyline points="6 9 12 3 18 9" opacity="0.3" />
          <polyline points="6 15 12 21 18 15" opacity="0.3" />
        </>
      )}
    </svg>
  );
}

function EmployeeTable({
  columns = [],
  data = [],
  sortKey,
  sortDirection,
  onSort,
  onView,
  onEdit,
  emptyMessage,
}) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const leadId = data[0]?.id;
  useEffect(() => {
    setPage(1);
  }, [leadId]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, page]);

  const totalPages = Math.ceil(data.length / pageSize) || 1;

  const handleSort = (key) => {
    if (!onSort) return;
    onSort(key);
    setPage(1);
  };

  if (data.length === 0) {
    return (
      <div className="employee-table employee-table--empty">
        <p className="employee-table__empty">{emptyMessage ?? t('table.noEmployees')}</p>
      </div>
    );
  }

  return (
    <div className="employee-table">
      <div className="employee-table__wrapper">
        <table className="employee-table__table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width }}
                  className={col.sortable ? 'employee-table__th--sortable' : ''}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <span className="employee-table__th-content">
                    {col.label}
                    {col.sortable && (
                      <SortIcon
                        direction={sortKey === col.key ? sortDirection : null}
                      />
                    )}
                  </span>
                </th>
              ))}
              <th className="employee-table__th-actions">{t('table.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row) => (
              <tr key={row.id}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.key === 'status' ? (
                      <StatusBadge
                        label={t(STATUS_KEYS[row.status] ?? row.status, row.status)}
                        variant={getStatusVariant(row.status)}
                      />
                    ) : col.render ? (
                      col.render(row)
                    ) : (
                      row[col.key]
                    )}
                  </td>
                ))}
                <td className="employee-table__td-actions">
                  <div className="employee-table__actions">
                  {onView && (
                    <button
                      type="button"
                      className="employee-table__action-btn"
                      onClick={() => onView(row)}
                      title={t('table.view')}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                  )}
                  {onEdit && (
                    <button
                      type="button"
                      className="employee-table__action-btn"
                      onClick={() => onEdit(row)}
                      title={t('table.edit')}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                  )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="employee-table__footer">
        <span className="employee-table__count">
          {t('table.showing', {
            from: (page - 1) * pageSize + 1,
            to: Math.min(page * pageSize, data.length),
            total: data.length,
          })}
        </span>
        <div className="employee-table__pagination">
          <button
            type="button"
            className="employee-table__page-btn"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            {t('common.previous')}
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              className={`employee-table__page-btn employee-table__page-btn--num ${
                p === page ? 'employee-table__page-btn--active' : ''
              }`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            className="employee-table__page-btn"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            {t('common.next')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmployeeTable;
