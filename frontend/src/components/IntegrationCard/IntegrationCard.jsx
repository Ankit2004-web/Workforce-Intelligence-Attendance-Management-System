import './IntegrationCard.css';

function IntegrationCard({
  title,
  description,
  icon,
  status,
  children,
  actions,
}) {
  return (
    <div className="integration-card">
      <div className="integration-card__header">
        <div className="integration-card__brand">
          {icon && <div className="integration-card__icon">{icon}</div>}
          <div>
            <h3 className="integration-card__title">{title}</h3>
            {description && <p className="integration-card__desc">{description}</p>}
          </div>
        </div>
        {status && (
          <span className={`integration-card__status integration-card__status--${status.type}`}>
            <span className="integration-card__status-dot" />
            {status.label}
          </span>
        )}
      </div>
      {children && <div className="integration-card__body">{children}</div>}
      {actions && <div className="integration-card__actions">{actions}</div>}
    </div>
  );
}

export default IntegrationCard;
