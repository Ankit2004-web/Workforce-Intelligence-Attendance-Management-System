import './ToggleSwitch.css';

function ToggleSwitch({ id, label, description, checked, onChange, disabled = false }) {
  return (
    <label className={`toggle-switch ${disabled ? 'toggle-switch--disabled' : ''}`} htmlFor={id}>
      <div className="toggle-switch__text">
        {label && <span className="toggle-switch__label">{label}</span>}
        {description && <span className="toggle-switch__desc">{description}</span>}
      </div>
      <input
        id={id}
        type="checkbox"
        className="toggle-switch__input"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={disabled}
      />
      <span className="toggle-switch__slider" aria-hidden="true" />
    </label>
  );
}

export default ToggleSwitch;
