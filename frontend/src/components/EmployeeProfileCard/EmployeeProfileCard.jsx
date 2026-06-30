import './EmployeeProfileCard.css';

function ProfileFieldList({ items = [] }) {
  return (
    <dl className="employee-profile-card__fields">
      {items.map((field) => (
        <div key={field.label} className="employee-profile-card__field">
          <dt className="employee-profile-card__label">{field.label}</dt>
          <dd className="employee-profile-card__value">{field.value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

function EmployeeProfileCard({ title, fields = [], sections = [], children }) {
  if (sections.length > 0) {
    return (
      <div className="employee-profile-card-group">
        {sections.map((section) => (
          <div key={section.title} className="employee-profile-card">
            <h3 className="employee-profile-card__title">{section.title}</h3>
            <ProfileFieldList items={section.items} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="employee-profile-card">
      {title && <h3 className="employee-profile-card__title">{title}</h3>}
      {fields.length > 0 ? (
        <ProfileFieldList items={fields} />
      ) : (
        children
      )}
    </div>
  );
}

export default EmployeeProfileCard;
