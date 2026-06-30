import { useState, useMemo } from 'react';
import ShiftCard from '../ShiftCard';
import {
  getWeekStart,
  getDaysInMonth,
  formatDateKey,
} from '../../services/mockShiftData';
import {
  getDaySummary,
  CATEGORY_LABEL_KEYS,
} from '../../utils/shiftCalendarUtils';
import { useTranslation } from '../../context/LanguageContext';
import './ShiftCalendar.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function ShiftCalendar({
  viewDate,
  viewMode,
  entries = [],
  aggregatedByDate = {},
  onHoverDay,
  onDayClick,
  onBadgeClick,
  highlightEmployeeIds = new Set(),
}) {
  const { t } = useTranslation();
  const [hoveredCell, setHoveredCell] = useState(null);
  const [focusedCell, setFocusedCell] = useState(null);

  const entriesByDate = useMemo(() => {
    const map = {};
    entries.forEach((entry) => {
      if (!map[entry.date]) map[entry.date] = [];
      map[entry.date].push(entry);
    });
    return map;
  }, [entries]);

  const days = useMemo(() => {
    if (viewMode === 'week') {
      const start = getWeekStart(viewDate);
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(d.getDate() + i);
        return d;
      });
    }

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const totalDays = getDaysInMonth(year, month);
    const startPad = firstDay.getDay();
    const cells = [];

    for (let i = 0; i < startPad; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) {
      cells.push(new Date(year, month, d));
    }
    return cells;
  }, [viewDate, viewMode]);

  const handleCellHover = (date, dayEntries) => {
    if (!date) return;
    const key = formatDateKey(date);
    setHoveredCell(key);
    onHoverDay?.({ date: key, entries: dayEntries });
  };

  const handleCellFocus = (date, dayEntries) => {
    if (!date) return;
    const key = formatDateKey(date);
    setFocusedCell(key);
    onHoverDay?.({ date: key, entries: dayEntries });
  };

  const todayKey = formatDateKey(new Date());
  const maxVisible = viewMode === 'week' ? 8 : 4;

  const formatDisplayDate = (date) =>
    date.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const isHighlightedDay = (dayEntries) => {
    if (!highlightEmployeeIds.size) return false;
    return dayEntries.some((entry) =>
      entry.employees?.some((emp) => highlightEmployeeIds.has(emp.employeePublicId)),
    );
  };

  return (
    <div className={`shift-calendar shift-calendar--${viewMode}`} role="grid" aria-label={t('shift.calendarTitle')}>
      <div className="shift-calendar__header-row" role="row">
        {viewMode === 'week'
          ? days.map((d) => (
              <div key={d.toISOString()} className="shift-calendar__weekday" role="columnheader">
                {WEEKDAYS[d.getDay()]}
              </div>
            ))
          : WEEKDAYS.map((wd) => (
              <div key={wd} className="shift-calendar__weekday" role="columnheader">
                {wd}
              </div>
            ))}
      </div>

      <div className="shift-calendar__grid">
        {days.map((date, index) => {
          if (!date) {
            return (
              <div
                key={`empty-${index}`}
                className="shift-calendar__cell shift-calendar__cell--empty"
                aria-hidden="true"
              />
            );
          }

          const dateKey = formatDateKey(date);
          const dayEntries = entriesByDate[dateKey] || [];
          const summary = getDaySummary(dayEntries);
          const aggregated = summary.aggregated;
          const holidayEntry = aggregated.find((item) => item.category === 'holiday');
          const isToday = dateKey === todayKey;
          const isHovered = hoveredCell === dateKey;
          const isFocused = focusedCell === dateKey;
          const showTooltip = isHovered || isFocused;
          const highlighted = isHighlightedDay(dayEntries);

          return (
            <div
              key={dateKey}
              role="gridcell"
              tabIndex={0}
              className={`shift-calendar__cell ${isToday ? 'shift-calendar__cell--today' : ''} ${
                isHovered || isFocused ? 'shift-calendar__cell--hovered' : ''
              } ${holidayEntry ? 'shift-calendar__cell--holiday' : ''} ${
                highlighted ? 'shift-calendar__cell--highlight' : ''
              }`}
              onMouseEnter={() => handleCellHover(date, dayEntries)}
              onMouseLeave={() => setHoveredCell(null)}
              onFocus={() => handleCellFocus(date, dayEntries)}
              onBlur={() => setFocusedCell(null)}
              onClick={() => onDayClick?.({ date: dateKey, entries: dayEntries, aggregated: aggregatedByDate[dateKey] ?? dayEntries })}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onDayClick?.({ date: dateKey, entries: dayEntries, aggregated: aggregatedByDate[dateKey] ?? dayEntries });
                }
              }}
              aria-label={`${formatDisplayDate(date)}${summary.scheduled ? `, ${summary.scheduled} scheduled` : ''}`}
            >
              <div className="shift-calendar__cell-header">
                <span className="shift-calendar__day-num">{date.getDate()}</span>
                {isToday && (
                  <span className="shift-calendar__today-badge">{t('shift.todayBadge')}</span>
                )}
                {holidayEntry?.holidayName && (
                  <span className="shift-calendar__holiday-marker" title={holidayEntry.holidayName}>
                    ★
                  </span>
                )}
              </div>

              <div className="shift-calendar__shifts">
                {aggregated.length === 0 ? (
                  <span className="shift-calendar__no-data">{t('common.notAvailable')}</span>
                ) : (
                  aggregated.slice(0, maxVisible).map((item) => {
                    const fullEntry = dayEntries.find((entry) => entry.category === item.category) ?? {
                      ...item,
                      date: dateKey,
                      employees: item.employees ?? [],
                    };
                    return (
                      <ShiftCard
                        key={item.category}
                        shiftType={t(CATEGORY_LABEL_KEYS[item.category] ?? item.shiftType, item.shiftType)}
                        category={item.category}
                        employeeCount={item.totalCount}
                        hasConflict={item.hasConflict}
                        holidayName={item.holidayName}
                        compact={viewMode === 'month'}
                        onClick={() => onBadgeClick?.({ ...fullEntry, date: dateKey, category: item.category, shiftType: item.shiftType ?? fullEntry.shiftType })}
                      />
                    );
                  })
                )}
                {aggregated.length > maxVisible && (
                  <span className="shift-calendar__more">
                    {t('shift.more', { count: aggregated.length - maxVisible })}
                  </span>
                )}
              </div>

              {showTooltip && (
                <div className="shift-calendar__tooltip" role="tooltip">
                  <strong className="shift-calendar__tooltip-date">{formatDisplayDate(date)}</strong>
                  <ul className="shift-calendar__tooltip-list">
                    <li>
                      <span className="shift-calendar__tooltip-dot shift-calendar__tooltip-dot--morning" />
                      {t('enum.shift.morning')}: {summary.morning}
                    </li>
                    <li>
                      <span className="shift-calendar__tooltip-dot shift-calendar__tooltip-dot--evening" />
                      {t('enum.shift.evening')}: {summary.evening}
                    </li>
                    <li>
                      <span className="shift-calendar__tooltip-dot shift-calendar__tooltip-dot--night" />
                      {t('enum.shift.night')}: {summary.night}
                    </li>
                    <li>
                      <span className="shift-calendar__tooltip-dot shift-calendar__tooltip-dot--general" />
                      {t('enum.shift.general')}: {summary.general}
                    </li>
                    <li>
                      <span className="shift-calendar__tooltip-dot shift-calendar__tooltip-dot--leave" />
                      {t('shift.category.leave')}: {summary.leave}
                    </li>
                    <li>
                      <span className="shift-calendar__tooltip-dot shift-calendar__tooltip-dot--holiday" />
                      {t('shift.holidayCount', { count: summary.holidays })}
                    </li>
                    <li className={summary.conflicts ? 'shift-calendar__tooltip-conflict' : ''}>
                      <span className="shift-calendar__tooltip-dot shift-calendar__tooltip-dot--conflict" />
                      {t('shift.conflictCount', { count: summary.conflicts })}
                    </li>
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ShiftCalendar;
