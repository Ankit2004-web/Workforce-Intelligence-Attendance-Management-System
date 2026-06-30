import './ConfigurationPanel.css';

function ConfigurationPanel({ title, description, children, status }) {
  return (
    <div className="config-panel">
      <div className="config-panel__header">
        <div>
          {title && <h3 className="config-panel__title">{title}</h3>}
          {description && <p className="config-panel__desc">{description}</p>}
        </div>
        {status && (
          <span className={`config-panel__status config-panel__status--${status.type}`}>
            {status.label}
          </span>
        )}
      </div>
      <div className="config-panel__body">{children}</div>
    </div>
  );
}

export default ConfigurationPanel;
