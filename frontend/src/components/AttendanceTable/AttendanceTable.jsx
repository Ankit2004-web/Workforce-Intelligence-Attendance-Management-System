import { useState, useMemo } from 'react';
import AttendanceStatusBadge from '../AttendanceStatusBadge';
import { useTranslation } from '../../context/LanguageContext';
import './AttendanceTable.css';

function SortIcon({ direction }) {
  return (
    <svg
      className={`attendance-table__sort-icon ${direction ? 'attendance-table__sort-icon--active' : ''}`}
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

function AttendanceTable({
  columns = [],
  data = [],
  sortKey,
  sortDirection,
  onSort,
  onRowClick,
  selectedId,
  emptyMessage,
  pageSize = 8,
}) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, page, pageSize]);

  const totalPages = Math.ceil(data.length / pageSize) || 1;

  const handleSort = (key) => {
    if (!onSort) return;
    onSort(key);
    setPage(1);
  };

  if (data.length === 0) {
    return (
      <div className="attendance-table attendance-table--empty">
        <p className="attendance-table__empty">{emptyMessage ?? t('table.noRecords')}</p>
      </div>
    );
  }

  return (
    <div className="attendance-table">
      <div className="attendance-table__wrapper">
        <table className="attendance-table__table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width }}
                  className={col.sortable ? 'attendance-table__th--sortable' : ''}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <span className="attendance-table__th-content">
                    {col.label}
                    {col.sortable && (
                      <SortIcon direction={sortKey === col.key ? sortDirection : null} />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row) => (
              <tr
                key={row.id}
                className={`${onRowClick ? 'attendance-table__row--clickable' : ''} ${
                  selectedId === row.id ? 'attendance-table__row--selected' : ''
                }`}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.key === 'status' ? (
                      <AttendanceStatusBadge status={row.status} />
                    ) : col.render ? (
                      col.render(row)
                    ) : (
                      row[col.key]
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="attendance-table__footer">
        <span className="attendance-table__count">
          {t('table.showing', {
            from: (page - 1) * pageSize + 1,
            to: Math.min(page * pageSize, data.length),
            total: data.length,
          })}
        </span>
        <div className="attendance-table__pagination">
          <button
            type="button"
            className="attendance-table__page-btn"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            {t('common.previous')}
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              className={`attendance-table__page-btn attendance-table__page-btn--num ${
                p === page ? 'attendance-table__page-btn--active' : ''
              }`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            className="attendance-table__page-btn"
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

export default AttendanceTable;
