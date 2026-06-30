import AnalyticsCard from '../AnalyticsCard';
import './KPISection.css';

function KPISection({ title, subtitle, kpis, columns = 4 }) {
  return (
    <section className="kpi-section">
      {(title || subtitle) && (
        <div className="kpi-section__header">
          {title && <h2 className="kpi-section__title">{title}</h2>}
          {subtitle && <p className="kpi-section__subtitle">{subtitle}</p>}
        </div>
      )}
      <div className={`kpi-section__grid kpi-section__grid--${columns}`}>
        {kpis.map((kpi) => (
          <AnalyticsCard key={kpi.label} {...kpi} />
        ))}
      </div>
    </section>
  );
}

export default KPISection;
