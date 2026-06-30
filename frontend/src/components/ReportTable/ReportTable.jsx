import { useTranslation } from '../../context/LanguageContext';
import './ReportTable.css';

function ReportTable({ columns, data, emptyMessage }) {
  const { t } = useTranslation();
  const resolvedEmptyMessage = emptyMessage ?? t('common.noData');

  if (!data.length) {
    return (
      <div className="report-table__empty">
        <p>{resolvedEmptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="report-table-wrapper">
      <table className="report-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="report-table__th">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row.id ?? index} className="report-table__row">
              {columns.map((col) => (
                <td key={col.key} className="report-table__td">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ReportTable;
