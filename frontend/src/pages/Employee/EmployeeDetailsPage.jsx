import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  PageHeader,
  EmployeeCard,
  EmployeeProfileCard,
  StatusBadge,
  DepartmentBadge,
} from '../../components';
import ProfileAvatar from '../../components/ProfileAvatar/ProfileAvatar';
import { fetchEmployee, fetchEmployees } from '../../services/employeeService';
import { getStatusVariant, EMPLOYMENT_TYPE_KEYS, getDepartmentColor } from '../../constants/employeeConstants';
import { getErrorMessage } from '../../services/apiUtils';
import { ROUTES } from '../../routes/routeConfig';
import { useTranslation } from '../../context/LanguageContext';
import './employee-shared.css';
import './EmployeeDetailsPage.css';

function ReportingPersonCard({
  person,
  roleLabel,
  highlight = false,
  linkTo,
}) {
  const card = (
    <article
      className={`emp-report-card ${highlight ? 'emp-report-card--current' : ''}`}
    >
      <ProfileAvatar
        name={person.name}
        firstName={person.firstName}
        lastName={person.lastName}
        imageUrl={person.profilePictureUrl}
        size="md"
        className="emp-report-card__avatar"
      />
      <div className="emp-report-card__body">
        <span className="emp-report-card__role">{roleLabel}</span>
        <h4 className="emp-report-card__name">{person.name}</h4>
        <div className="emp-report-card__meta">
          <span className="emp-report-card__code">{person.employeeCode}</span>
          {person.department && (
            <>
              <span className="emp-report-card__dot" aria-hidden="true">·</span>
              <DepartmentBadge
                department={person.department}
                variant={getDepartmentColor(person.department)}
              />
            </>
          )}
        </div>
        {person.jobTitle && (
          <p className="emp-report-card__title">{person.jobTitle}</p>
        )}
      </div>
      {linkTo && (
        <span className="emp-report-card__arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </span>
      )}
    </article>
  );

  if (linkTo) {
    return (
      <Link to={linkTo} className="emp-report-card-link">
        {card}
      </Link>
    );
  }

  return card;
}

function EmployeeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('profile');
  const [employee, setEmployee] = useState(null);
  const [manager, setManager] = useState(null);
  const [directReports, setDirectReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const tabs = [
    { id: 'profile', label: t('employee.tab.profile') },
    { id: 'reporting', label: t('employee.tab.reporting') },
  ];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const [detail, list] = await Promise.all([
          fetchEmployee(id),
          fetchEmployees(1, 200),
        ]);
        if (cancelled) return;
        setEmployee(detail);
        const items = list.items ?? [];
        setManager(
          items.find(
            (item) => item.name?.toLowerCase() === detail.manager?.toLowerCase(),
          ) ?? null,
        );
        setDirectReports(items.filter((item) => item.manager === detail.name));
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, t('employee.notFoundTitle')));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, t]);

  if (loading) {
    return <div className="emp-page"><p className="emp-loading">{t('employee.loadingOne')}</p></div>;
  }

  if (!employee || error) {
    return (
      <div className="emp-page">
        <div className="emp-not-found">
          <h2>{t('employee.notFoundTitle')}</h2>
          <p>{error || t('employee.notFoundMessage')}</p>
          <Link to={ROUTES.EMPLOYEES} className="emp-btn emp-btn--primary">{t('employee.backToList')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="emp-page employee-details-page">
      <PageHeader
        title={t('employee.detailsTitle')}
        subtitle={t('employee.detailsSubtitle', { name: employee.name })}
        actions={
          <>
            <button type="button" className="emp-btn emp-btn--secondary" onClick={() => navigate(ROUTES.EMPLOYEES)}>
              {t('employee.backToList')}
            </button>
            <button type="button" className="emp-btn emp-btn--primary" onClick={() => navigate(`${ROUTES.EMPLOYEE_EDIT}/${employee.id}`)}>
              {t('employee.editEmployee')}
            </button>
          </>
        }
      />

      <EmployeeCard employee={employee} profilePictureUrl={employee.profilePictureUrl} />

      <nav className="emp-tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`emp-tab ${activeTab === tab.id ? 'emp-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'profile' && (
        <EmployeeProfileCard
          sections={[
            {
              title: t('employee.section.contact'),
              items: [
                { label: t('employee.email'), value: employee.email },
                { label: t('employee.phone'), value: employee.phone || t('common.notAvailable') },
                { label: t('employee.field.location'), value: employee.locationName || t('common.notAvailable') },
              ],
            },
            {
              title: t('employee.section.employment'),
              items: [
                { label: t('employee.department'), value: employee.department },
                { label: t('employee.jobTitle'), value: employee.jobTitle || t('common.notAvailable') },
                { label: t('employee.joiningDate'), value: employee.joiningDate },
                {
                  label: t('employee.employmentType'),
                  value: t(EMPLOYMENT_TYPE_KEYS[employee.employmentType] ?? employee.employmentType, employee.employmentType),
                },
                { label: t('employee.workingShift'), value: employee.workingShift },
                {
                  label: t('employee.field.status'),
                  value: (
                    <StatusBadge
                      label={employee.status}
                      variant={getStatusVariant(employee.status)}
                    />
                  ),
                },
              ],
            },
          ]}
        />
      )}

      {activeTab === 'reporting' && (
        <div className="emp-reporting">
          <div className="emp-reporting__summary">
            <div className="emp-reporting__stat">
              <span className="emp-reporting__stat-value">
                {manager ? '1' : '0'}
              </span>
              <span className="emp-reporting__stat-label">{t('employee.manager')}</span>
            </div>
            <div className="emp-reporting__stat">
              <span className="emp-reporting__stat-value">{directReports.length}</span>
              <span className="emp-reporting__stat-label">{t('employee.directReports')}</span>
            </div>
          </div>

          <div className="emp-reporting__chain">
            <section className="emp-reporting__section">
              <h3 className="emp-reporting__section-title">{t('employee.reportsTo')}</h3>
              {manager ? (
                <ReportingPersonCard
                  person={manager}
                  roleLabel={t('employee.manager')}
                  linkTo={`${ROUTES.EMPLOYEES}/${manager.id}`}
                />
              ) : employee.manager && employee.manager !== '—' ? (
                <ReportingPersonCard
                  person={{
                    name: employee.manager,
                    employeeCode: t('common.notAvailable'),
                    department: employee.department,
                  }}
                  roleLabel={t('employee.manager')}
                />
              ) : (
                <div className="emp-reporting__empty">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <p>{t('employee.noManager')}</p>
                </div>
              )}
            </section>

            <div className="emp-reporting__connector" aria-hidden="true">
              <span className="emp-reporting__connector-line" />
              <span className="emp-reporting__connector-node" />
              <span className="emp-reporting__connector-line" />
            </div>

            <section className="emp-reporting__section emp-reporting__section--current">
              <h3 className="emp-reporting__section-title">{t('employee.currentEmployee')}</h3>
              <ReportingPersonCard
                person={employee}
                roleLabel={employee.jobTitle || t('employee.tab.profile')}
                highlight
              />
            </section>

            {directReports.length > 0 && (
              <>
                <div className="emp-reporting__connector emp-reporting__connector--branch" aria-hidden="true">
                  <span className="emp-reporting__connector-line" />
                  <span className="emp-reporting__connector-node" />
                </div>

                <section className="emp-reporting__section emp-reporting__section--team">
                  <div className="emp-reporting__section-head">
                    <h3 className="emp-reporting__section-title">{t('employee.directReports')}</h3>
                    <span className="emp-reporting__count">
                      {t('employee.reportCount', { count: directReports.length })}
                    </span>
                  </div>
                  <div className="emp-reporting__team-grid">
                    {directReports.map((report) => (
                      <ReportingPersonCard
                        key={report.id}
                        person={report}
                        roleLabel={report.jobTitle || t('employee.directReports')}
                        linkTo={`${ROUTES.EMPLOYEES}/${report.id}`}
                      />
                    ))}
                  </div>
                </section>
              </>
            )}

            {directReports.length === 0 && (
              <section className="emp-reporting__section emp-reporting__section--team">
                <h3 className="emp-reporting__section-title">{t('employee.directReports')}</h3>
                <div className="emp-reporting__empty emp-reporting__empty--inline">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <p>{t('employee.noDirectReports')}</p>
                </div>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeDetailsPage;
