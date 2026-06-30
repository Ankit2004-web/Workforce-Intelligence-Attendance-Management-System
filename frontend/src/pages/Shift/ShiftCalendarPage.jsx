import { useState, useMemo, useEffect, useCallback } from 'react';

import { PageHeader, ConfirmModal } from '../../components';

import ShiftCalendar from '../../components/ShiftCalendar/ShiftCalendar';

import ShiftLegend from '../../components/ShiftLegend';

import AssignShiftModal from '../../components/ShiftCalendar/AssignShiftModal';

import DayDetailPanel from '../../components/ShiftCalendar/DayDetailPanel';

import ShiftBadgeDetailModal from '../../components/ShiftCalendar/ShiftBadgeDetailModal';

import ShiftExportMenu from '../../components/ShiftCalendar/ShiftExportMenu';

import {

  fetchShiftCalendar,

  fetchShifts,

  createShiftAssignment,

} from '../../services/shiftService';

import { fetchDepartments } from '../../services/lookupService';

import { fetchEmployees } from '../../services/employeeService';

import { fetchAllLeaveRequests, fetchLeaveRequests } from '../../services/leaveService';

import { getErrorMessage } from '../../services/apiUtils';

import { formatDateKey } from '../../services/mockShiftData';

import {

  computeCalendarKpis,

  getDaySummary,

  exportCalendarToCsv,

  exportCalendarToExcel,

  exportCalendarToPdf,

  getDepartmentLabel,

  datesInRange,

} from '../../utils/shiftCalendarUtils';

import {

  buildDetailRecords,

  aggregateDetailRecords,

  filterCalendarData,

  validateAssignment,

  buildCopyWeekDrafts,

  buildAutoScheduleDrafts,

  getPeriodBounds,

  getEmployeeSearchHighlight,

} from '../../utils/shiftCalendarData';

import {

  addDraftAssignments,

  removeDraftAssignment,

  publishPeriod,

} from '../../utils/shiftCalendarStore';

import { getShiftCalendarPermissions } from '../../utils/shiftCalendarPermissions';

import { useTranslation } from '../../context/LanguageContext';

import { usePermissions } from '../../hooks/usePermissions';

import { useCurrentEmployeePublicId } from '../../hooks/useCurrentEmployee';

import ShiftNav from './ShiftNav';

import './shift-shared.css';

import './ShiftCalendarPage.css';



const ALL_TEAMS = 'All Teams';

const ALL_DEPARTMENTS = 'All Departments';



function KpiIcon({ type }) {

  const icons = {

    scheduled: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>),

    morning: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /></svg>),

    evening: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 18a5 5 0 0 0-10 0" /><line x1="12" y1="2" x2="12" y2="9" /></svg>),

    night: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>),

    leave: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>),

    open: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>),

    conflict: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>),

  };

  return <span className="shift-kpi-card__icon">{icons[type]}</span>;

}



function ShiftCalendarPage() {

  const { t } = useTranslation();

  const { roleCode } = usePermissions();

  const employeePublicId = useCurrentEmployeePublicId();

  const permissions = useMemo(() => getShiftCalendarPermissions(roleCode), [roleCode]);



  const [viewDate, setViewDate] = useState(new Date());

  const [viewMode, setViewMode] = useState('month');

  const [team, setTeam] = useState(ALL_TEAMS);

  const [department, setDepartment] = useState(ALL_DEPARTMENTS);

  const [shiftType, setShiftType] = useState('');

  const [employeeSearch, setEmployeeSearch] = useState('');

  const [legendFilter, setLegendFilter] = useState(null);

  const [sidebarFilter, setSidebarFilter] = useState(null);

  const [hoverInfo, setHoverInfo] = useState(null);



  const [detailRecords, setDetailRecords] = useState([]);

  const [departments, setDepartments] = useState([]);

  const [shiftTemplates, setShiftTemplates] = useState([]);

  const [employees, setEmployees] = useState([]);

  const [leaveRequests, setLeaveRequests] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [actionLoading, setActionLoading] = useState('');

  const [toast, setToast] = useState(null);

  const [draftTick, setDraftTick] = useState(0);



  const [assignOpen, setAssignOpen] = useState(false);

  const [assignDefaults, setAssignDefaults] = useState({});

  const [assignValidation, setAssignValidation] = useState(null);

  const [selectedDay, setSelectedDay] = useState(null);

  const [selectedBadge, setSelectedBadge] = useState(null);

  const [employeeListModal, setEmployeeListModal] = useState(null);

  const [exportOpen, setExportOpen] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState(null);



  const period = useMemo(() => getPeriodBounds(viewDate, viewMode), [viewDate, viewMode]);



  const showToast = useCallback((message, tone = 'success') => {

    setToast({ message, tone });

    window.setTimeout(() => setToast(null), 4000);

  }, []);



  const reloadDrafts = useCallback(() => setDraftTick((v) => v + 1), []);



  const loadCalendar = useCallback(async () => {

    setLoading(true);

    setError('');

    try {

      const [rawCalendar, deptList, templates, employeeList, leaves] = await Promise.all([

        fetchShiftCalendar({ from: period.from, to: period.to }),

        fetchDepartments().catch(() => []),

        fetchShifts().catch(() => []),

        fetchEmployees(1, 200).then((r) => r.items ?? []).catch(() => []),

        permissions.viewAll
          ? fetchAllLeaveRequests().catch(() => [])
          : employeePublicId
            ? fetchLeaveRequests(employeePublicId).catch(() => [])
            : Promise.resolve([]),

      ]);



      const details = buildDetailRecords({

        rawCalendarItems: rawCalendar,

        employees: employeeList,

        leaveRequests: leaves,

        shiftTemplates: templates,

        from: period.from,

        to: period.to,

      });



      setDetailRecords(details);

      const apiDepartments = deptList.map((d) => getDepartmentLabel(d)).filter(Boolean);
      const employeeDepartments = [...new Set(employeeList.map((emp) => emp.department).filter(Boolean))];
      setDepartments(apiDepartments.length ? apiDepartments : employeeDepartments);

      setShiftTemplates(templates);

      setEmployees(employeeList);

      setLeaveRequests(leaves);

    } catch (err) {

      setError(getErrorMessage(err, t('shift.loadCalendarError')));

    } finally {

      setLoading(false);

    }

  }, [period.from, period.to, permissions.viewAll, employeePublicId, t]);



  useEffect(() => {

    loadCalendar();

  }, [loadCalendar, draftTick]);



  const managerDepartment = useMemo(() => {

    if (!permissions.manageTeamOnly) return null;

    const self = employees.find((emp) => (emp.publicId ?? emp.id) === employeePublicId);

    return self?.department ?? null;

  }, [permissions.manageTeamOnly, employees, employeePublicId]);



  const aggregatedEntries = useMemo(

    () => aggregateDetailRecords(detailRecords),

    [detailRecords],

  );



  const filteredEntries = useMemo(() => filterCalendarData(aggregatedEntries, {

    team,

    department,

    shiftType,

    legendFilter,

    sidebarFilter,

    employeeSearch,

    viewOwnEmployeeId: permissions.viewAll ? null : employeePublicId,

    managerDepartment,

  }), [

    aggregatedEntries, team, department, shiftType, legendFilter, sidebarFilter,

    employeeSearch, permissions.viewAll, employeePublicId, managerDepartment,

  ]);



  const highlightEmployeeIds = useMemo(

    () => getEmployeeSearchHighlight(detailRecords, employeeSearch),

    [detailRecords, employeeSearch],

  );



  const aggregatedByDate = useMemo(() => {

    const map = {};

    filteredEntries.forEach((entry) => {

      if (!map[entry.date]) map[entry.date] = [];

      map[entry.date].push(entry);

    });

    return map;

  }, [filteredEntries]);



  const periodLabel = useMemo(() => {

    if (viewMode === 'month') {

      return viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

    }

    const start = new Date(viewDate);

    start.setDate(start.getDate() - start.getDay());

    const end = new Date(start);

    end.setDate(end.getDate() + 6);

    return `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;

  }, [viewDate, viewMode]);



  const navigatePeriod = (direction) => {

    setViewDate((prev) => {

      const d = new Date(prev);

      if (viewMode === 'month') d.setMonth(d.getMonth() + direction);

      else d.setDate(d.getDate() + direction * 7);

      return d;

    });

  };



  const goToday = () => setViewDate(new Date());



  const teamOptions = useMemo(() => {

    const values = new Set([ALL_TEAMS]);

    aggregatedEntries.forEach((entry) => { if (entry.team) values.add(entry.team); });

    return [...values];

  }, [aggregatedEntries]);



  const departmentOptions = useMemo(() => [ALL_DEPARTMENTS, ...departments], [departments]);



  const shiftTypeOptions = useMemo(() => {

    const values = new Set();

    shiftTemplates.forEach((tpl) => values.add(tpl.templateName ?? tpl.name));

    return [...values].filter(Boolean);

  }, [shiftTemplates]);



  const kpis = useMemo(() => computeCalendarKpis(filteredEntries), [filteredEntries]);



  const todayKey = formatDateKey(new Date());

  const todayStaffing = useMemo(() => {

    const todayEntries = filteredEntries.filter((entry) => entry.date === todayKey);

    return getDaySummary(todayEntries);

  }, [filteredEntries, todayKey]);



  const hoverSummary = useMemo(() => {

    if (!hoverInfo?.entries) return null;

    return getDaySummary(hoverInfo.entries);

  }, [hoverInfo]);



  const kpiCards = [

    { key: 'scheduled', label: t('shift.kpi.scheduledToday'), value: kpis.scheduledToday, tone: 'primary' },

    { key: 'morning', label: t('shift.kpi.morningCount'), value: kpis.morningCount, tone: 'morning' },

    { key: 'evening', label: t('shift.kpi.eveningCount'), value: kpis.eveningCount, tone: 'evening' },

    { key: 'night', label: t('shift.kpi.nightCount'), value: kpis.nightCount, tone: 'night' },

    { key: 'leave', label: t('shift.kpi.onLeave'), value: kpis.onLeave, tone: 'leave' },

    { key: 'open', label: t('shift.kpi.openShifts'), value: kpis.openShifts, tone: 'open' },

    { key: 'conflict', label: t('shift.kpi.conflicts'), value: kpis.conflicts, tone: 'conflict' },

  ];



  const openAssignModal = (defaults = {}) => {

    setAssignDefaults(defaults);

    setAssignValidation(null);

    setAssignOpen(true);

  };



  const handleAssignSubmit = async (form) => {

    const validation = validateAssignment({

      employeePublicIds: form.employeePublicIds,

      startDate: form.startDate,

      endDate: form.endDate,

      shiftType: form.shiftType,

      existingDetails: detailRecords,

      leaveRequests,

      shiftTemplates,

    });

    setAssignValidation(validation);

    if (validation.errors.length > 0) {

      showToast(validation.errors[0], 'error');

      return;

    }



    const template = shiftTemplates.find(

      (tpl) => (tpl.templateName ?? tpl.name) === form.shiftType,

    );

    if (!template) {

      showToast(t('shift.toast.templateMissing'), 'error');

      return;

    }



    const assignmentDates = datesInRange(form.startDate, form.endDate);



    setActionLoading('assign');

    try {

      for (const empId of form.employeePublicIds) {

        const emp = employees.find((e) => (e.publicId ?? e.id) === empId);

        for (const assignmentDate of assignmentDates) {

          await createShiftAssignment({

            employeePublicId: empId,

            shiftPublicId: template.publicId ?? template.id,

            effectiveFrom: assignmentDate,

            effectiveTo: assignmentDate,

            notes: form.notes,

          });

          addDraftAssignments([{

            date: assignmentDate,

            employeePublicId: empId,

            employeeName: emp?.name ?? 'Unknown',

            employeeCode: emp?.employeeCode ?? '—',

            shiftPublicId: template.publicId ?? template.id,

            shiftType: form.shiftType,

            startTime: form.startTime,

            endTime: form.endTime,

            department: form.department || emp?.department,

            notes: form.notes,

            status: 'published',

          }]);

        }

      }

      validation.warnings.forEach((warning) => showToast(warning, 'warning'));

      showToast(t('shift.toast.assigned'));

      setAssignOpen(false);

      reloadDrafts();

      await loadCalendar();

    } catch (err) {

      showToast(getErrorMessage(err, t('shift.saveAssignmentError')), 'error');

    } finally {

      setActionLoading('');

    }

  };



  const handleCopyWeek = () => {

    setConfirmDialog({

      title: t('shift.confirm.copyTitle'),

      message: t('shift.confirm.copyMessage'),

      confirmLabel: t('shift.confirm.copyAction'),

      onConfirm: async () => {

        setConfirmDialog(null);

        setActionLoading('copy');

        try {

          const drafts = buildCopyWeekDrafts(detailRecords, period.from, period.to);

          addDraftAssignments(drafts);

          showToast(t('shift.toast.copied'));

          reloadDrafts();

          await loadCalendar();

        } catch (err) {

          showToast(getErrorMessage(err, t('shift.loadCalendarError')), 'error');

        } finally {

          setActionLoading('');

        }

      },

    });

  };



  const handleAutoSchedule = () => {

    setConfirmDialog({

      title: t('shift.confirm.autoTitle'),

      message: t('shift.confirm.autoMessage'),

      confirmLabel: t('shift.action.autoSchedule'),

      onConfirm: async () => {

        setConfirmDialog(null);

        setActionLoading('auto');

        try {

          const drafts = buildAutoScheduleDrafts({

            employees,

            leaveRequests,

            existingDetails: detailRecords,

            shiftTemplates,

            from: period.from,

            to: period.to,

            department,

            team,

          });

          addDraftAssignments(drafts);

          showToast(t('shift.toast.autoScheduled', { count: drafts.length }));

          reloadDrafts();

          await loadCalendar();

        } catch (err) {

          showToast(getErrorMessage(err, t('shift.loadCalendarError')), 'error');

        } finally {

          setActionLoading('');

        }

      },

    });

  };



  const handlePublish = () => {

    setConfirmDialog({

      title: t('shift.confirm.publishTitle'),

      message: t('shift.confirm.publishMessage'),

      confirmLabel: t('shift.action.publishSchedule'),

      onConfirm: async () => {

        setConfirmDialog(null);

        setActionLoading('publish');

        try {

          publishPeriod(period.from, period.to);

          showToast(t('shift.toast.published'));

          reloadDrafts();

          await loadCalendar();

        } finally {

          setActionLoading('');

        }

      },

    });

  };



  const handleExport = (format) => {

    const filters = { team, department, shiftType, employeeSearch };

    if (format === 'csv') exportCalendarToCsv(filteredEntries, periodLabel);

    else if (format === 'excel') exportCalendarToExcel(filteredEntries, periodLabel);

    else if (format === 'pdf') exportCalendarToPdf(filteredEntries, periodLabel, filters);

    else if (format === 'print') window.print();

    showToast(t('shift.toast.exported'));

  };



  const handleLegendToggle = (key) => {

    setLegendFilter((prev) => (prev === key ? null : key));

  };



  const handleSidebarFilter = (key) => {

    setSidebarFilter((prev) => (prev === key ? null : key));

  };



  const handleDeleteDayShifts = (date, entries) => {

    setConfirmDialog({

      title: t('shift.confirm.deleteTitle'),

      message: t('shift.confirm.deleteMessage', { date }),

      confirmLabel: t('common.delete'),

      variant: 'danger',

      onConfirm: () => {

        entries.forEach((entry) => {

          entry.employees?.forEach((emp) => removeDraftAssignment(emp.id));

          if (entry.id) removeDraftAssignment(entry.id);

        });

        setConfirmDialog(null);

        setSelectedDay(null);

        showToast(t('shift.toast.deleted'));

        reloadDrafts();

        loadCalendar();

      },

    });

  };



  const handleRemoveBadge = (badge) => {

    badge.employees?.forEach((emp) => removeDraftAssignment(emp.id));

    if (badge.id) removeDraftAssignment(badge.id);

    setSelectedBadge(null);

    showToast(t('shift.toast.removed'));

    reloadDrafts();

    loadCalendar();

  };



  const isEmpty = !loading && filteredEntries.length === 0;

  const teamLabel = (value) => (value === ALL_TEAMS ? t('filter.allTeams') : value);

  const deptLabel = (value) => (value === ALL_DEPARTMENTS ? t('filter.allDepartments') : value);



  return (

    <div className="shift-page shift-calendar-page">

      <div className="shift-calendar-page__print-header" aria-hidden="true">

        <h1>{t('shift.calendarTitle')} — {periodLabel}</h1>

        <p>{t('shift.print.generated', { date: new Date().toLocaleString() })}</p>

        <p>{team !== ALL_TEAMS ? `${t('shift.teamFilter')}: ${team}` : ''} {department !== ALL_DEPARTMENTS ? `${t('shift.departmentFilter')}: ${department}` : ''}</p>

      </div>



      <PageHeader title={t('shift.calendarTitle')} subtitle={t('shift.calendarSubtitle')} />

      <ShiftNav />



      {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}

      {toast && (

        <div className={`shift-toast shift-toast--${toast.tone}`} role="status">{toast.message}</div>

      )}



      <section className="shift-kpi-grid" aria-label={t('shift.kpiSection')}>

        {kpiCards.map((card) => (

          <article key={card.key} className={`shift-kpi-card shift-kpi-card--${card.tone}`}>

            <KpiIcon type={card.key} />

            <div className="shift-kpi-card__body">

              <span className="shift-kpi-card__value">{card.value}</span>

              <span className="shift-kpi-card__label">{card.label}</span>

            </div>

          </article>

        ))}

      </section>



      <div className="shift-calendar-toolbar">

        <div className="shift-controls">

          <div className="shift-controls__view-toggle">

            <button type="button" className={`shift-controls__view-btn ${viewMode === 'month' ? 'shift-controls__view-btn--active' : ''}`} onClick={() => setViewMode('month')}>{t('shift.monthView')}</button>

            <button type="button" className={`shift-controls__view-btn ${viewMode === 'week' ? 'shift-controls__view-btn--active' : ''}`} onClick={() => setViewMode('week')}>{t('shift.weekView')}</button>

          </div>

          <div className="shift-controls__nav">

            <button type="button" className="shift-btn shift-btn--ghost" onClick={() => navigatePeriod(-1)} disabled={!!actionLoading}>{t('shift.previous')}</button>

            <span className="shift-controls__period">{periodLabel}</span>

            <button type="button" className="shift-btn shift-btn--ghost" onClick={() => navigatePeriod(1)} disabled={!!actionLoading}>{t('shift.next')}</button>

            <button type="button" className="shift-btn shift-btn--secondary" onClick={goToday} disabled={!!actionLoading}>{t('shift.today')}</button>

          </div>

        </div>



        <div className="shift-quick-actions">

          {permissions.assign && (

            <button type="button" className="shift-action-btn shift-action-btn--assign" onClick={() => openAssignModal()} disabled={!!actionLoading}>

              {actionLoading === 'assign' ? t('shift.processing') : t('shift.action.assignShift')}

            </button>

          )}

          {permissions.copyWeek && (

            <button type="button" className="shift-action-btn" onClick={handleCopyWeek} disabled={!!actionLoading}>

              {actionLoading === 'copy' ? t('shift.processing') : t('shift.action.copyPreviousWeek')}

            </button>

          )}

          {permissions.autoSchedule && (

            <button type="button" className="shift-action-btn" onClick={handleAutoSchedule} disabled={!!actionLoading}>

              {actionLoading === 'auto' ? t('shift.processing') : t('shift.action.autoSchedule')}

            </button>

          )}

          {permissions.publish && (

            <button type="button" className="shift-action-btn" onClick={handlePublish} disabled={!!actionLoading}>

              {actionLoading === 'publish' ? t('shift.processing') : t('shift.action.publishSchedule')}

            </button>

          )}

          {permissions.export && (

            <div className="shift-quick-actions__export-wrap">

              <button type="button" className="shift-action-btn" onClick={() => setExportOpen((v) => !v)} disabled={!!actionLoading}>

                {t('shift.action.export')}

              </button>

              <ShiftExportMenu isOpen={exportOpen} onClose={() => setExportOpen(false)} onExport={handleExport} />

            </div>

          )}

          {permissions.print && (

            <button type="button" className="shift-action-btn" onClick={() => handleExport('print')} disabled={!!actionLoading}>

              {t('shift.action.print')}

            </button>

          )}

        </div>

      </div>



      <div className="shift-filters shift-filters--enhanced">

        <div className="shift-filter-field">

          <label htmlFor="shift-team" className="shift-filter-label">{t('shift.teamFilter')}</label>

          <select id="shift-team" className="shift-filter-select" value={team} onChange={(e) => setTeam(e.target.value)}>

            {teamOptions.map((teamValue) => <option key={teamValue} value={teamValue}>{teamLabel(teamValue)}</option>)}

          </select>

        </div>

        <div className="shift-filter-field">

          <label htmlFor="shift-dept" className="shift-filter-label">{t('shift.departmentFilter')}</label>

          <select id="shift-dept" className="shift-filter-select" value={department} onChange={(e) => setDepartment(e.target.value)}>

            {departmentOptions.map((d) => <option key={d} value={d}>{deptLabel(d)}</option>)}

          </select>

        </div>

        <div className="shift-filter-field">

          <label htmlFor="shift-type" className="shift-filter-label">{t('shift.shiftTypeFilter')}</label>

          <select id="shift-type" className="shift-filter-select" value={shiftType} onChange={(e) => setShiftType(e.target.value)}>

            <option value="">{t('shift.allShiftTypes')}</option>

            {shiftTypeOptions.map((s) => <option key={s} value={s}>{s}</option>)}

          </select>

        </div>

        <div className="shift-filter-field">

          <label htmlFor="shift-search" className="shift-filter-label">{t('shift.searchEmployee')}</label>

          <input id="shift-search" type="search" className="shift-filter-select" value={employeeSearch} onChange={(e) => setEmployeeSearch(e.target.value)} placeholder={t('shift.searchEmployeePlaceholder')} />

        </div>

      </div>



      <div className="shift-calendar-layout">

        <div className="shift-calendar-layout__main">

          {isEmpty ? (

            <div className="shift-empty-state">

              <div className="shift-empty-state__icon" aria-hidden="true">📅</div>

              <h3>{t('shift.empty.title')}</h3>

              <p>{t('shift.empty.message')}</p>

              {permissions.assign && (

                <button type="button" className="shift-btn shift-btn--primary shift-action-btn--assign" onClick={() => openAssignModal()}>

                  {t('shift.action.assignShift')}

                </button>

              )}

            </div>

          ) : (

            <ShiftCalendar

              viewDate={viewDate}

              viewMode={viewMode}

              entries={filteredEntries}

              aggregatedByDate={aggregatedByDate}

              onHoverDay={setHoverInfo}

              onDayClick={(payload) => setSelectedDay(payload)}

              onBadgeClick={(badge) => setSelectedBadge(badge)}

              highlightEmployeeIds={highlightEmployeeIds}

            />

          )}

          {loading && <p className="shift-calendar-page__loading">{t('shift.loadingCalendar')}</p>}

        </div>



        <aside className="shift-calendar-page__sidebar">

          <div className="shift-staffing-card">

            <h3 className="shift-staffing-card__title">{t('shift.staffingToday')}</h3>

            <ul className="shift-staffing-card__list">

              {[

                { key: 'morning', count: todayStaffing.morning, tone: 'morning', label: t('enum.shift.morning') },

                { key: 'evening', count: todayStaffing.evening, tone: 'evening', label: t('enum.shift.evening') },

                { key: 'night', count: todayStaffing.night, tone: 'night', label: t('enum.shift.night') },

              ].map((row) => (

                <li key={row.key}>

                  <button type="button" className={`shift-staffing-card__button ${sidebarFilter === row.key ? 'shift-staffing-card__button--active' : ''}`} onClick={() => handleSidebarFilter(row.key)}>

                    <span className={`shift-staffing-card__dot shift-staffing-card__dot--${row.tone}`} />

                    <span className="shift-staffing-card__label">{row.label}</span>

                    <span className="shift-staffing-card__value">{t('shift.assignedCount', { count: row.count })}</span>

                  </button>

                </li>

              ))}

              <li className="shift-staffing-card__divider" role="separator" />

              {[

                { key: 'leave', count: todayStaffing.leave, tone: 'leave', label: t('shift.kpi.onLeave') },

                { key: 'open', count: todayStaffing.openShifts, tone: 'open', label: t('shift.kpi.openShifts') },

                { key: 'conflict', count: todayStaffing.conflicts, tone: 'conflict', label: t('shift.kpi.conflicts'), warn: true },

              ].map((row) => (

                <li key={row.key}>

                  <button type="button" className={`shift-staffing-card__button ${sidebarFilter === row.key ? 'shift-staffing-card__button--active' : ''}`} onClick={() => handleSidebarFilter(row.key)}>

                    <span className={`shift-staffing-card__dot shift-staffing-card__dot--${row.tone}`} />

                    <span className="shift-staffing-card__label">{row.label}</span>

                    <span className={`shift-staffing-card__value ${row.warn && row.count > 0 ? 'shift-staffing-card__value--warn' : ''}`}>{row.count}</span>

                  </button>

                </li>

              ))}

            </ul>

          </div>



          {hoverSummary && hoverInfo && (

            <div className="shift-hover-card">

              <h4 className="shift-hover-card__title">{t('shift.daySummary')}</h4>

              <p className="shift-hover-card__date">{hoverInfo.date}</p>

              <ul className="shift-hover-card__list">

                <li>{t('enum.shift.morning')}: {hoverSummary.morning}</li>

                <li>{t('enum.shift.evening')}: {hoverSummary.evening}</li>

                <li>{t('enum.shift.night')}: {hoverSummary.night}</li>

                <li>{t('enum.shift.general')}: {hoverSummary.general}</li>

                <li>{t('shift.category.leave')}: {hoverSummary.leave}</li>

                {hoverSummary.conflicts > 0 && <li className="shift-hover-card__conflict">{t('shift.conflictCount', { count: hoverSummary.conflicts })}</li>}

              </ul>

            </div>

          )}



          <ShiftLegend activeFilter={legendFilter} onFilterToggle={handleLegendToggle} />

        </aside>

      </div>



      <AssignShiftModal

        isOpen={assignOpen}

        onClose={() => setAssignOpen(false)}

        onSubmit={handleAssignSubmit}

        employees={employees}

        departments={departments}

        shiftTemplates={shiftTemplates}

        defaults={assignDefaults}

        loading={actionLoading === 'assign'}

        validationMessages={assignValidation}

      />



      {selectedDay && (

        <DayDetailPanel

          date={selectedDay.date}

          entries={selectedDay.entries}

          permissions={permissions}

          onClose={() => setSelectedDay(null)}

          onAssign={(date) => { setSelectedDay(null); openAssignModal({ startDate: date, endDate: date }); }}

          onEdit={(date) => { setSelectedDay(null); openAssignModal({ startDate: date, endDate: date }); }}

          onDelete={handleDeleteDayShifts}

          onViewEmployees={(date, entries) => {

            const list = entries.flatMap((entry) => entry.employees ?? []);

            setEmployeeListModal({ date, employees: list });

          }}

        />

      )}



      <ShiftBadgeDetailModal

        isOpen={Boolean(selectedBadge)}

        badge={selectedBadge}

        permissions={permissions}

        onClose={() => setSelectedBadge(null)}

        onEdit={(badge) => { setSelectedBadge(null); openAssignModal({ startDate: badge.date, endDate: badge.date, shiftType: badge.shiftType }); }}

        onRemove={handleRemoveBadge}

      />



      {employeeListModal && (

        <div className="shift-employee-list-modal" role="dialog" aria-modal="true">

          <div className="shift-employee-list-modal__backdrop" onClick={() => setEmployeeListModal(null)} />

          <div className="shift-employee-list-modal__dialog">

            <h3>{t('shift.dayDetail.viewEmployees')} — {employeeListModal.date}</h3>

            <ul>

              {employeeListModal.employees.length === 0

                ? <li>{t('shift.badge.noEmployees')}</li>

                : employeeListModal.employees.map((emp) => (

                  <li key={emp.id ?? emp.employeePublicId}>{emp.employeeName} ({emp.employeeCode}) — {emp.shiftType}</li>

                ))}

            </ul>

            <button type="button" className="shift-btn shift-btn--secondary" onClick={() => setEmployeeListModal(null)}>{t('common.close')}</button>

          </div>

        </div>

      )}



      <ConfirmModal

        isOpen={Boolean(confirmDialog)}

        title={confirmDialog?.title}

        message={confirmDialog?.message}

        confirmLabel={confirmDialog?.confirmLabel}

        variant={confirmDialog?.variant ?? 'primary'}

        onConfirm={confirmDialog?.onConfirm}

        onCancel={() => setConfirmDialog(null)}

      />

    </div>

  );

}



export default ShiftCalendarPage;

