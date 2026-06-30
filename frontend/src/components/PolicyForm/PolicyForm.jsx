import './PolicyForm.css';

function PolicyForm({ fields, values, onChange, errors = {} }) {
  return (
    <div className="policy-form">
      {fields.map((field) => (
        <div key={field.key} className={`policy-form__field ${field.fullWidth ? 'policy-form__field--full' : ''}`}>
          <label htmlFor={field.key} className="policy-form__label">
            {field.label}
            {field.required && <span className="policy-form__required">*</span>}
          </label>
          {field.type === 'textarea' ? (
            <textarea
              id={field.key}
              className={`policy-form__textarea ${errors[field.key] ? 'policy-form__input--error' : ''}`}
              value={values[field.key] ?? ''}
              onChange={(e) => onChange(field.key, e.target.value)}
              rows={field.rows || 3}
              placeholder={field.placeholder}
            />
          ) : field.type === 'select' ? (
            <select
              id={field.key}
              className={`policy-form__select ${errors[field.key] ? 'policy-form__input--error' : ''}`}
              value={values[field.key] ?? ''}
              onChange={(e) => onChange(field.key, field.type === 'number' ? Number(e.target.value) : e.target.value)}
            >
              {field.options.map((opt) => (
                <option key={opt.value ?? opt} value={opt.value ?? opt}>
                  {opt.label ?? opt}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={field.key}
              type={field.type || 'text'}
              className={`policy-form__input ${errors[field.key] ? 'policy-form__input--error' : ''}`}
              value={values[field.key] ?? ''}
              onChange={(e) => onChange(field.key, field.type === 'number' ? Number(e.target.value) : e.target.value)}
              placeholder={field.placeholder}
              min={field.min}
              max={field.max}
            />
          )}
          {field.hint && !errors[field.key] && (
            <span className="policy-form__hint">{field.hint}</span>
          )}
          {errors[field.key] && (
            <span className="policy-form__error" role="alert">{errors[field.key]}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export default PolicyForm;
