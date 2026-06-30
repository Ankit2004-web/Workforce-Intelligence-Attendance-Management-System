import { useState, useMemo, useEffect } from 'react';
import { PageHeader, FilterPanel } from '../../components';
import ShiftTemplateCard from '../../components/ShiftTemplateCard';
import ShiftAssignmentTable from '../../components/ShiftAssignmentTable';
import ShiftConflictAlert from '../../components/ShiftConflictAlert';
import {
  TEAMS,
  DEPARTMENTS,
  validateShiftAssignment,
} from '../../services/mockShiftData';
import {
  fetchShiftTemplatesForCards,
  fetchShiftAssignments,
  createShiftAssignments,
} from '../../services/shiftService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import ShiftNav from './ShiftNav';
import './shift-shared.css';
import './ShiftAssignmentPage.css';

const ALL_TEAMS = 'All Teams';
const ALL_DEPARTMENTS = 'All Departments';

function ShiftAssignmentPage() {
  const { t } = useTranslation();
  const [team, setTeam] = useState(ALL_TEAMS);
  const [department, setDepartment] = useState(ALL_DEPARTMENTS);
  const [dateFrom, setDateFrom] = useState('2026-06-01');
  const [dateTo, setDateTo] = useState('2026-06-30');
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [effectiveDate, setEffectiveDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const [templateItems, assignmentItems] = await Promise.all([
          fetchShiftTemplatesForCards(),
          fetchShiftAssignments({ from: dateFrom, to: dateTo }),
        ]);
        if (!cancelled) {
          setTemplates(templateItems);
          setEmployees(assignmentItems);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, t('shift.loadAssignmentError')));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [dateFrom, dateTo, t]);

  const [successMessage, setSuccessMessage] = useState('');
  const [validationResult, setValidationResult] = useState(null);

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      if (team !== ALL_TEAMS && emp.team !== team) return false;
      if (department !== ALL_DEPARTMENTS && emp.department !== department) return false;
      return true;
    });
  }, [employees, team, department]);

  const handleShiftChange = (id, newShift) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, newShift } : e)),
    );
    setValidationResult(null);
    setSuccessMessage('');
  };

  const applyTemplateToAll = () => {
    if (!selectedTemplate) return;
    setEmployees((prev) =>
      prev.map((e) => {
        if (!filteredEmployees.find((f) => f.id === e.id)) return e;
        return { ...e, newShift: selectedTemplate.name };
      }),
    );
  };

  const handlePreview = () => {
    const result = validateShiftAssignment(
      filteredEmployees,
      selectedTemplate?.name,
      effectiveDate,
      endDate,
    );
    setValidationResult(result);
    setPreviewMode(true);
    setTimeout(() => setPreviewMode(false), 3000);
  };

  const handleAssign = async () => {
    const result = validateShiftAssignment(
      filteredEmployees,
      selectedTemplate?.name,
      effectiveDate,
      endDate,
    );
    setValidationResult(result);
    if (result.errors.length > 0) return;

    try {
      const assignments = filteredEmployees
        .filter((e) => e.newShift)
        .map((e) => ({
          employeePublicId: e.employeePublicId,
          shiftName: e.newShift,
          effectiveDate,
          endDate,
        }));
      await createShiftAssignments({ assignments });
      setEmployees((prev) =>
        prev.map((e) => {
          if (e.newShift) {
            return { ...e, currentShift: e.newShift, newShift: '' };
          }
          return e;
        }),
      );
      setSuccessMessage(
        t('shift.assignmentsSaved', {
          count: filteredEmployees.filter((e) => e.newShift).length || t('common.all').toLowerCase(),
        }),
      );
    } catch (err) {
      setError(getErrorMessage(err, t('shift.saveAssignmentError')));
    }
  };

  const handleReset = () => {
    setEmployees((prev) => prev.map((e) => ({ ...e, newShift: '' })));
    setSelectedTemplate(null);
    setEffectiveDate('');
    setEndDate('');
    setValidationResult(null);
    setSuccessMessage('');
    setPreviewMode(false);
  };

  const handleBulkUpload = () => {
    applyTemplateToAll();
    setSuccessMessage(t('shift.bulkUploadSimulated'));
  };

  const handleResetFilters = () => {
    setTeam(ALL_TEAMS);
    setDepartment(ALL_DEPARTMENTS);
    setDateFrom('2026-06-01');
    setDateTo('2026-06-30');
  };

  const teamLabel = (value) => (value === ALL_TEAMS ? t('filter.allTeams') : value);
  const deptLabel = (value) => (value === ALL_DEPARTMENTS ? t('filter.allDepartments') : value);

  return (
    <div className="shift-page shift-assignment-page">
      <PageHeader
        title={t('shift.assignmentTitle')}
        subtitle={t('shift.assignmentSubtitle')}
      />

      <ShiftNav />
      {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}

      {successMessage && (
        <div className="shift-success-toast" role="status">{successMessage}</div>
      )}

      <FilterPanel onReset={handleResetFilters}>
        <div className="shift-filters">
          <div className="shift-filter-field">
            <label htmlFor="assign-team" className="shift-filter-label">{t('filter.team')}</label>
            <select id="assign-team" className="shift-filter-select" value={team} onChange={(e) => setTeam(e.target.value)}>
              {TEAMS.map((teamValue) => <option key={teamValue} value={teamValue}>{teamLabel(teamValue)}</option>)}
            </select>
          </div>
          <div className="shift-filter-field">
            <label htmlFor="assign-dept" className="shift-filter-label">{t('filter.department')}</label>
            <select id="assign-dept" className="shift-filter-select" value={department} onChange={(e) => setDepartment(e.target.value)}>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{deptLabel(d)}</option>)}
            </select>
          </div>
          <div className="shift-filter-field">
            <label htmlFor="assign-from" className="shift-filter-label">{t('filter.dateFrom')}</label>
            <input id="assign-from" type="date" className="shift-form-input" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="shift-filter-field">
            <label htmlFor="assign-to" className="shift-filter-label">{t('filter.dateTo')}</label>
            <input id="assign-to" type="date" className="shift-form-input" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        </div>
      </FilterPanel>

      <section className="shift-form-section">
        <h3 className="shift-form-section__title">{t('shift.shiftTemplates')}</h3>
        <div className="shift-template-grid">
          {templates.map((template) => (
            <ShiftTemplateCard
              key={template.id}
              template={template}
              selected={selectedTemplate?.id === template.id}
              onSelect={setSelectedTemplate}
            />
          ))}
        </div>
      </section>

      <section className="shift-form-section">
        <h3 className="shift-form-section__title">{t('shift.assignmentPeriod')}</h3>
        <div className="shift-form-row">
          <div className="shift-form-field">
            <label htmlFor="effective-date" className="shift-form-label">{t('shift.effectiveDate')}</label>
            <input
              id="effective-date"
              type="date"
              className="shift-form-input"
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
            />
          </div>
          <div className="shift-form-field">
            <label htmlFor="end-date" className="shift-form-label">{t('shift.endDate')}</label>
            <input
              id="end-date"
              type="date"
              className="shift-form-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="shift-form-field shift-assignment-page__apply-template">
            <span className="shift-form-label">&nbsp;</span>
            <button
              type="button"
              className="shift-btn shift-btn--secondary"
              onClick={applyTemplateToAll}
              disabled={!selectedTemplate}
            >
              {t('shift.applyTemplate')}
            </button>
          </div>
        </div>
      </section>

      {validationResult && (
        <ShiftConflictAlert
          errors={validationResult.errors}
          alerts={validationResult.warnings}
        />
      )}

      <div className="shift-actions-bar">
        <button type="button" className="shift-btn shift-btn--primary" onClick={handleAssign}>
          {t('shift.assign')}
        </button>
        <button type="button" className="shift-btn shift-btn--secondary" onClick={handlePreview}>
          {t('shift.preview')}
        </button>
        <button type="button" className="shift-btn shift-btn--ghost" onClick={handleReset}>
          {t('common.reset')}
        </button>
        <button type="button" className="shift-btn shift-btn--secondary" onClick={handleBulkUpload}>
          {t('shift.bulkUpload')}
        </button>
      </div>

      <ShiftAssignmentTable
        employees={loading ? [] : filteredEmployees}
        shiftOptions={templates.map((template) => template.name)}
        onShiftChange={handleShiftChange}
        previewMode={previewMode}
      />
    </div>
  );
}

export default ShiftAssignmentPage;
