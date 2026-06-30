import './SettingsCard.css';

function SettingsCard({ title, description, children, className = '' }) {
  return (
    <section className={`settings-card ${className}`}>
      {(title || description) && (
        <div className="settings-card__header">
          {title && <h3 className="settings-card__title">{title}</h3>}
          {description && <p className="settings-card__desc">{description}</p>}
        </div>
      )}
      <div className="settings-card__body">{children}</div>
    </section>
  );
}

export default SettingsCard;
