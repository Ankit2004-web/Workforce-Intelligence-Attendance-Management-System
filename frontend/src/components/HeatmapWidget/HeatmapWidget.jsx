import { Fragment } from 'react';
import { getHeatmapColor, getLeaveHeatmapColor } from '../../services/mockReportData';
import { useTranslation } from '../../context/LanguageContext';
import './HeatmapWidget.css';

function HeatmapWidget({ title, subtitle, rowLabels, colLabels, values, type = 'attendance' }) {
  const { t } = useTranslation();
  const flat = values.flat();
  const min = Math.min(...flat);
  const max = Math.max(...flat);
  const getColor = type === 'leave' ? getLeaveHeatmapColor : getHeatmapColor;
  const unitSuffix = type === 'attendance' ? '%' : ` ${t('common.days')}`;

  return (
    <div className="heatmap-widget">
      <div className="heatmap-widget__header">
        <h3 className="heatmap-widget__title">{title}</h3>
        {subtitle && <p className="heatmap-widget__subtitle">{subtitle}</p>}
      </div>

      <div
        className="heatmap-widget__grid"
        style={{ '--cols': colLabels.length }}
      >
        <div className="heatmap-widget__corner" />
        {colLabels.map((col) => (
          <div key={col} className="heatmap-widget__col-label">{col}</div>
        ))}

        {rowLabels.map((row, ri) => (
          <Fragment key={row}>
            <div className="heatmap-widget__row-label">{row}</div>
            {values[ri].map((val, ci) => (
              <div
                key={`${ri}-${ci}`}
                className="heatmap-widget__cell"
                style={{ backgroundColor: getColor(val, min, max) }}
                title={`${row} · ${colLabels[ci]}: ${val}${unitSuffix}`}
              >
                <span className="heatmap-widget__cell-value">{val}</span>
              </div>
            ))}
          </Fragment>
        ))}
      </div>

      <div className="heatmap-widget__legend">
        <span className="heatmap-widget__legend-label">{t('enum.priority.low')}</span>
        <div className="heatmap-widget__legend-bar">
          {[0.2, 0.4, 0.6, 0.8, 1].map((r) => (
            <span
              key={r}
              className="heatmap-widget__legend-swatch"
              style={{ backgroundColor: getColor(min + (max - min) * r, min, max) }}
            />
          ))}
        </div>
        <span className="heatmap-widget__legend-label">{t('enum.priority.high')}</span>
      </div>
    </div>
  );
}

export default HeatmapWidget;
