import { useTranslation } from '../../context/LanguageContext';
import './ShiftAssignmentTable.css';

function ShiftAssignmentTable({
  employees = [],
  shiftOptions = [],
  onShiftChange,
  previewMode,
}) {
  const { t } = useTranslation();

  if (employees.length === 0) {
    return (
      <div className="shift-assignment-table shift-assignment-table--empty">
        <p>{t('shift.noEmployeesFiltered')}</p>
      </div>
    );
  }

  return (
    <div className="shift-assignment-table">
      <div className="shift-assignment-table__wrapper">
        <table className="shift-assignment-table__table">
          <thead>
            <tr>
              <th>{t('table.employeeCode')}</th>
              <th>{t('table.employeeName')}</th>
              <th>{t('filter.department')}</th>
              <th>{t('table.currentShift')}</th>
              <th>{t('table.newShift')}</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr
                key={emp.id}
                className={`${
                  emp.newShift && emp.newShift !== emp.currentShift
                    ? 'shift-assignment-table__row--changed'
                    : ''
                } ${previewMode ? 'shift-assignment-table__row--preview' : ''}`}
              >
                <td>{emp.employeeCode}</td>
                <td className="shift-assignment-table__name">{emp.name}</td>
                <td>{emp.department}</td>
                <td>
                  <span className="shift-assignment-table__current">{emp.currentShift}</span>
                </td>
                <td>
                  <select
                    className="shift-assignment-table__select"
                    value={emp.newShift || ''}
                    onChange={(e) => onShiftChange?.(emp.id, e.target.value)}
                    disabled={previewMode}
                  >
                    <option value="">{t('shift.noChange')}</option>
                    {shiftOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ShiftAssignmentTable;
