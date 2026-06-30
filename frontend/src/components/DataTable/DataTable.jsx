import { useTranslation } from '../../context/LanguageContext';
import './DataTable.css';

function DataTable({ columns = [], data = [], emptyMessage }) {
  const { t } = useTranslation();
  const resolvedEmptyMessage = emptyMessage ?? t('common.noData');

  if (data.length === 0) {
    return (
      <div className="data-table data-table--empty">
        <p className="data-table__empty">{resolvedEmptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="data-table">
      <div className="data-table__wrapper">
        <table className="data-table__table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} style={{ width: col.width }}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => (
              <tr key={row.id ?? rowIndex}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
