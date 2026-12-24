import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components';
import SettingsCard from '../../components/SettingsCard';
import PolicyForm from '../../components/PolicyForm';
import ConfigurationPanel from '../../components/ConfigurationPanel';
import IntegrationCard from '../../components/IntegrationCard';
import ToggleSwitch from '../../components/ToggleSwitch';
import {
  DEFAULT_ATTENDANCE_POLICY,
  DEFAULT_LEAVE_POLICY,
  DEFAULT_SECURITY_POLICY,
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_SSO_CONFIG,
  DEFAULT_TEAMS_CONFIG,
  cloneSettings,
} from '../../services/mockSettingsData';
import { ROUTES } from '../../routes/routeConfig';
import { getTeamsWebhookUrl, setTeamsWebhookUrl } from '../../services/notificationPreferencesStore';
import { fetchSettings, updateSettings, testTeamsWebhook } from '../../services/settingsService';
import { clearSsoConfigCache } from '../../services/authService';
import { fetchPublishedLeavePolicy, updatePublishedLeavePolicy } from '../../services/leavePolicyService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import SettingsNav from './SettingsNav';
import SettingsLogoutCard from './SettingsLogoutCard';
import './settings-shared.css';
import './SystemSettingsPage.css';

const TABS = [
  { id: 'attendance', labelKey: 'settings.tab.attendance' },
  { id: 'leave', labelKey: 'settings.tab.leave' },
  { id: 'security', labelKey: 'settings.tab.security' },
  { id: 'notifications', labelKey: 'settings.tab.notifications' },
  { id: 'sso', labelKey: 'settings.tab.sso' },
  { id: 'teams', labelKey: 'settings.tab.teams' },
];

const ATTENDANCE_FIELD_DEFS = [
  { key: 'shiftStartTime', labelKey: 'settings.shiftStartTime', type: 'time' },
  { key: 'gracePeriod', labelKey: 'settings.gracePeriod', type: 'number', min: 0, max: 60 },
  { key: 'lateArrivalThreshold', labelKey: 'settings.lateThreshold', type: 'number', min: 0 },
  { key: 'halfDayThreshold', labelKey: 'settings.halfDayThreshold', type: 'number', min: 1, max: 8 },
  { key: 'overtimeRules', labelKey: 'settings.overtimeRules', type: 'textarea', fullWidth: true },
];

const LEAVE_FIELD_DEFS = [
  { key: 'annualLeaveAllocation', labelKey: 'settings.annualLeave', type: 'number', min: 0 },
  { key: 'sickLeaveAllocation', labelKey: 'settings.sickLeave', type: 'number', min: 0 },
  { key: 'leaveApprovalLevels', labelKey: 'settings.approvalLevels', type: 'number', min: 1, max: 5 },
  { key: 'carryForwardRules', labelKey: 'settings.carryForward', type: 'textarea', fullWidth: true },
];

const SECURITY_FIELD_DEFS = [
  { key: 'passwordExpiryDays', labelKey: 'settings.passwordExpiry', type: 'number', min: 30, max: 365 },
  { key: 'minPasswordLength', labelKey: 'settings.minPasswordLength', type: 'number', min: 8, max: 32 },
  { key: 'sessionTimeout', labelKey: 'settings.sessionTimeout', type: 'number', min: 5, max: 480 },
];

function SystemSettingsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('attendance');
  const [attendancePolicy, setAttendancePolicy] = useState(() => cloneSettings(DEFAULT_ATTENDANCE_POLICY));
  const [leavePolicy, setLeavePolicy] = useState(() => cloneSettings(DEFAULT_LEAVE_POLICY));
  const [securityPolicy, setSecurityPolicy] = useState(() => cloneSettings(DEFAULT_SECURITY_POLICY));
  const [notifSettings, setNotifSettings] = useState(() => cloneSettings(DEFAULT_NOTIFICATION_SETTINGS));
  const [ssoConfig, setSsoConfig] = useState(() => cloneSettings(DEFAULT_SSO_CONFIG));
  const [teamsConfig, setTeamsConfig] = useState(() => ({
    ...cloneSettings(DEFAULT_TEAMS_CONFIG),
    webhookUrl: getTeamsWebhookUrl() || DEFAULT_TEAMS_CONFIG.webhookUrl,
  }));
  const [testing, setTesting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const updatePolicy = (setter) => (key, value) => setter((prev) => ({ ...prev, [key]: value }));

  const attendanceFields = useMemo(
    () => ATTENDANCE_FIELD_DEFS.map((field) => ({ ...field, label: t(field.labelKey) })),
    [t],
  );
  const leaveFields = useMemo(
    () => LEAVE_FIELD_DEFS.map((field) => ({ ...field, label: t(field.labelKey) })),
    [t],
  );
  const securityFields = useMemo(
    () => SECURITY_FIELD_DEFS.map((field) => ({ ...field, label: t(field.labelKey) })),
    [t],
  );

  const connectionStatus = (connected) => (
    connected
      ? { type: 'connected', label: t('settings.connected') }
      : { type: 'disconnected', label: t('settings.notConnected') }
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setPageError('');
      try {
        const [
          attendance,
          leave,
          security,
          notifications,
          sso,
          teams,
        ] = await Promise.all([
          fetchSettings('attendance').catch(() => null),
          fetchPublishedLeavePolicy().catch(() => null),
          fetchSettings('security').catch(() => null),
          fetchSettings('notifications').catch(() => null),
          fetchSettings('sso').catch(() => null),
          fetchSettings('teams').catch(() => null),
        ]);
        if (!cancelled) {
          if (attendance) setAttendancePolicy((prev) => ({ ...prev, ...attendance }));
          if (leave) setLeavePolicy((prev) => ({ ...prev, ...leave }));
          if (security) setSecurityPolicy((prev) => ({ ...prev, ...security }));
          if (notifications) setNotifSettings((prev) => ({ ...prev, ...notifications }));
          if (sso) setSsoConfig((prev) => ({ ...prev, ...sso }));
          if (teams) setTeamsConfig((prev) => ({ ...prev, ...teams }));
        }
      } catch (err) {
        if (!cancelled) {
          setPageError(getErrorMessage(err, t('settings.loadError')));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [t]);

  const frequencyOptions = useMemo(
    () => [
      { value: 'immediate', labelKey: 'settings.freq.immediate' },
      { value: 'hourly', labelKey: 'settings.freq.hourly' },
      { value: 'daily', labelKey: 'settings.freq.daily' },
    ],
    [],
  );

  const handleSaveDraft = async (type) => {
    try {
      if (type === 'leave') {
        await updatePublishedLeavePolicy(leavePolicy);
      } else if (type === 'attendance') {
        await updateSettings('attendance', attendancePolicy);
      } else if (type === 'security') {
        await updateSettings('security', securityPolicy);
      } else if (type === 'notifications') {
        await updateSettings('notifications', notifSettings);
      } else if (type === 'sso') {
        await updateSettings('sso', ssoConfig);
        clearSsoConfigCache();
      } else if (type === 'teams') {
        await updateSettings('teams', teamsConfig);
      }
      navigate(`${ROUTES.SUCCESS}?type=policy-draft-saved`);
    } catch (err) {
      setPageError(getErrorMessage(err, t('settings.saveDraftError')));
    }
  };

  const handlePublish = async () => {
    try {
      if (activeTab === 'attendance') {
        await updateSettings('attendance', attendancePolicy);
      } else if (activeTab === 'leave') {
        await updatePublishedLeavePolicy(leavePolicy);
      }
      navigate(`${ROUTES.SUCCESS}?type=settings-published`);
    } catch (err) {
      setPageError(getErrorMessage(err, t('settings.publishError')));
    }
  };

  const handleSaveSecurity = async () => {
    try {
      await updateSettings('security', securityPolicy);
      navigate(`${ROUTES.SUCCESS}?type=security-saved`);
    } catch (err) {
      setPageError(getErrorMessage(err, t('settings.saveSecurityError')));
    }
  };

  const handleTestTeams = async () => {
    setTesting(true);
    setPageError('');
    try {
      await testTeamsWebhook(teamsConfig.webhookUrl);
      navigate(`${ROUTES.SUCCESS}?type=teams-connected`);
    } catch (err) {
      setPageError(getErrorMessage(err, t('settings.teamsTestError')));
    } finally {
      setTesting(false);
    }
  };

  const handleSaveTeams = async () => {
    setTeamsWebhookUrl(teamsConfig.webhookUrl?.trim() ?? '');
    try {
      await updateSettings('teams', teamsConfig);
      navigate(`${ROUTES.SUCCESS}?type=configuration-updated`);
    } catch (err) {
      setPageError(getErrorMessage(err, t('settings.saveTeamsError')));
    }
  };

  const azureIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
    </svg>
  );

  const teamsIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );

  return (
    <div className="settings-page system-settings-page">
      <PageHeader
        title={t('settings.systemTitle')}
        subtitle={t('settings.systemSubtitle')}
      />

      <SettingsNav />
      {pageError && <div className="auth-alert auth-alert--error" role="alert">{pageError}</div>}
      {loading && <p className="emp-loading">{t('settings.loading')}</p>}

      <div className="settings-tabs system-settings-page__tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`settings-tab ${activeTab === tab.id ? 'settings-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      {!loading && activeTab === 'attendance' && (
        <SettingsCard title={t('settings.attendanceTitle')} description={t('settings.attendanceDesc')}>
          <PolicyForm fields={attendanceFields} values={attendancePolicy} onChange={updatePolicy(setAttendancePolicy)} />
          <div className="settings-actions-row">
            <button type="button" className="settings-btn settings-btn--secondary" onClick={() => handleSaveDraft('attendance')}>{t('settings.saveDraft')}</button>
            <button type="button" className="settings-btn settings-btn--primary" onClick={handlePublish}>{t('settings.publishPolicy')}</button>
          </div>
        </SettingsCard>
      )}

      {!loading && activeTab === 'leave' && (
        <SettingsCard title={t('settings.leaveTitle')} description={t('settings.leaveDesc')}>
          <PolicyForm fields={leaveFields} values={leavePolicy} onChange={updatePolicy(setLeavePolicy)} />
          <div className="system-settings-page__leave-rules">
            <h4 className="system-settings-page__rules-title">{t('settings.leaveTypeRules')}</h4>
            <p className="system-settings-page__rules-desc">
              {t('settings.leaveTypeRulesDesc')}
            </p>
            <div className="system-settings-page__rules-table-wrap">
              <table className="system-settings-page__rules-table">
                <thead>
                  <tr>
                    <th>{t('settings.leaveType')}</th>
                    <th>{t('settings.leaveCode')}</th>
                    <th>{t('settings.maxDaysPerYear')}</th>
                    <th>{t('settings.active')}</th>
                  </tr>
                </thead>
                <tbody>
                  {leavePolicy.rules.map((rule, index) => (
                    <tr key={rule.leaveTypeCode}>
                      <td>{rule.leaveTypeName}</td>
                      <td>{rule.leaveTypeCode}</td>
                      <td>
                        <input
                          type="number"
                          className="settings-form-input system-settings-page__rules-input"
                          min="0"
                          placeholder={t('settings.notSet')}
                          value={rule.maxDaysPerYear ?? ''}
                          onChange={(e) => {
                            const value = e.target.value === '' ? null : Number(e.target.value);
                            setLeavePolicy((prev) => ({
                              ...prev,
                              rules: prev.rules.map((r, i) =>
                                i === index ? { ...r, maxDaysPerYear: value } : r,
                              ),
                            }));
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={rule.isActive}
                          onChange={(e) => {
                            setLeavePolicy((prev) => ({
                              ...prev,
                              rules: prev.rules.map((r, i) =>
                                i === index ? { ...r, isActive: e.target.checked } : r,
                              ),
                            }));
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="settings-actions-row">
            <button type="button" className="settings-btn settings-btn--secondary" onClick={() => handleSaveDraft('leave')}>{t('settings.saveDraft')}</button>
            <button type="button" className="settings-btn settings-btn--primary" onClick={handlePublish}>{t('settings.publishPolicy')}</button>
          </div>
        </SettingsCard>
      )}

      {!loading && activeTab === 'security' && (
        <SettingsCard title={t('settings.securityTitle')} description={t('settings.securityDesc')}>
          <PolicyForm fields={securityFields} values={securityPolicy} onChange={updatePolicy(setSecurityPolicy)} />
          <div className="system-settings-page__toggle-section">
            <ToggleSwitch
              id="mfa-enforcement"
              label={t('settings.mfaEnforcement')}
              description={t('settings.mfaDesc')}
              checked={securityPolicy.mfaEnforcement}
              onChange={(v) => setSecurityPolicy((p) => ({ ...p, mfaEnforcement: v }))}
            />
          </div>
          <div className="settings-actions-row">
            <button type="button" className="settings-btn settings-btn--primary" onClick={handleSaveSecurity}>{t('settings.saveSecurityPolicy')}</button>
          </div>
        </SettingsCard>
      )}

      {!loading && activeTab === 'notifications' && (
        <SettingsCard title={t('settings.tab.notifications')} description={t('settings.notificationsDesc')}>
          <ToggleSwitch id="sys-email" label={t('settings.emailNotifications')} description={t('settings.emailNotificationsDesc')} checked={notifSettings.emailEnabled} onChange={(v) => setNotifSettings((p) => ({ ...p, emailEnabled: v }))} />
          <ToggleSwitch id="sys-teams" label={t('settings.teamsNotifications')} description={t('settings.teamsNotificationsDesc')} checked={notifSettings.teamsEnabled} onChange={(v) => setNotifSettings((p) => ({ ...p, teamsEnabled: v }))} />
          <ToggleSwitch id="sys-inapp" label={t('settings.inAppNotifications')} description={t('settings.inAppNotificationsDesc')} checked={notifSettings.inAppEnabled} onChange={(v) => setNotifSettings((p) => ({ ...p, inAppEnabled: v }))} />
          <div className="settings-form-field system-settings-page__frequency">
            <label htmlFor="notif-frequency" className="settings-form-label">{t('settings.notificationFrequency')}</label>
            <select id="notif-frequency" className="settings-form-select" value={notifSettings.frequency} onChange={(e) => setNotifSettings((p) => ({ ...p, frequency: e.target.value }))}>
              {frequencyOptions.map((o) => <option key={o.value} value={o.value}>{t(o.labelKey)}</option>)}
            </select>
          </div>
          <div className="settings-actions-row">
            <button
              type="button"
              className="settings-btn settings-btn--primary"
              onClick={async () => {
                try {
                  await updateSettings('notifications', notifSettings);
                  navigate(`${ROUTES.SUCCESS}?type=configuration-updated`);
                } catch (err) {
                  setPageError(getErrorMessage(err, t('settings.saveNotifError')));
                }
              }}
            >
              {t('settings.saveSettings')}
            </button>
          </div>
        </SettingsCard>
      )}

      {!loading && activeTab === 'sso' && (
        <IntegrationCard
          title={t('settings.ssoTitle')}
          description={t('settings.ssoDesc')}
          icon={azureIcon}
          status={connectionStatus(Boolean(ssoConfig.clientId && (ssoConfig.microsoftSecretSaved || ssoConfig.microsoftClientSecret)))}
        >
          <ConfigurationPanel title={t('settings.ssoTitle')}>
            <div className="settings-form-grid">
              <div className="settings-form-field settings-form-field--full">
                <label htmlFor="tenant-id" className="settings-form-label">{t('settings.azureTenantId')}</label>
                <input id="tenant-id" className="settings-form-input" value={ssoConfig.tenantId} onChange={(e) => setSsoConfig((p) => ({ ...p, tenantId: e.target.value }))} />
              </div>
              <div className="settings-form-field settings-form-field--full">
                <label htmlFor="client-id" className="settings-form-label">{t('settings.clientId')}</label>
                <input id="client-id" className="settings-form-input" value={ssoConfig.clientId} autoComplete="off" onChange={(e) => setSsoConfig((p) => ({ ...p, clientId: e.target.value }))} />
              </div>
              <div className="settings-form-field settings-form-field--full">
                <label htmlFor="microsoft-client-secret" className="settings-form-label">{t('settings.microsoftClientSecret')}</label>
                <input
                  id="microsoft-client-secret"
                  type="password"
                  className="settings-form-input"
                  value={ssoConfig.microsoftClientSecret}
                  autoComplete="new-password"
                  placeholder={ssoConfig.microsoftSecretSaved ? '••••••••' : ''}
                  onChange={(e) => setSsoConfig((p) => ({ ...p, microsoftClientSecret: e.target.value }))}
                />
                <span className="settings-form-hint">{t('settings.microsoftSecretHint')}</span>
              </div>
              <div className="settings-form-field settings-form-field--full">
                <label htmlFor="redirect-uri" className="settings-form-label">{t('settings.redirectUri')}</label>
                <input id="redirect-uri" className="settings-form-input" readOnly value={`${window.location.origin}/auth/microsoft/callback`} />
              </div>
            </div>
          </ConfigurationPanel>
          <div className="settings-actions-row">
            <button
              type="button"
              className="settings-btn settings-btn--primary"
              onClick={async () => {
                try {
                  await updateSettings('sso', ssoConfig);
                  clearSsoConfigCache();
                  setSsoConfig((prev) => ({
                    ...prev,
                    microsoftSecretSaved: Boolean(prev.microsoftSecretSaved || prev.microsoftClientSecret),
                    microsoftClientSecret: '',
                  }));
                  navigate(`${ROUTES.SUCCESS}?type=configuration-updated`);
                } catch (err) {
                  setPageError(getErrorMessage(err, t('settings.saveSsoError')));
                }
              }}
            >
              {t('settings.saveConfiguration')}
            </button>
          </div>
        </IntegrationCard>
      )}

      {!loading && activeTab === 'sso' && (
        <IntegrationCard
          title={t('settings.googleTitle')}
          description={t('settings.googleDesc')}
          status={connectionStatus(Boolean(ssoConfig.googleClientId && (ssoConfig.googleSecretSaved || ssoConfig.googleClientSecret)))}
        >
          <ConfigurationPanel title={t('settings.googleTitle')}>
            <div className="settings-form-grid">
              <div className="settings-form-field settings-form-field--full">
                <label htmlFor="google-client-id" className="settings-form-label">{t('settings.googleClientId')}</label>
                <input
                  id="google-client-id"
                  className="settings-form-input"
                  value={ssoConfig.googleClientId}
                  autoComplete="off"
                  onChange={(e) => setSsoConfig((p) => ({ ...p, googleClientId: e.target.value }))}
                />
              </div>
              <div className="settings-form-field settings-form-field--full">
                <label htmlFor="google-client-secret" className="settings-form-label">{t('settings.googleClientSecret')}</label>
                <input
                  id="google-client-secret"
                  type="password"
                  className="settings-form-input"
                  value={ssoConfig.googleClientSecret}
                  autoComplete="new-password"
                  placeholder={ssoConfig.googleSecretSaved ? '••••••••' : ''}
                  onChange={(e) => setSsoConfig((p) => ({ ...p, googleClientSecret: e.target.value }))}
                />
                <span className="settings-form-hint">{t('settings.googleSecretHint')}</span>
              </div>
              <div className="settings-form-field settings-form-field--full">
                <label htmlFor="google-redirect-uri" className="settings-form-label">{t('settings.googleRedirectUri')}</label>
                <input
                  id="google-redirect-uri"
                  className="settings-form-input"
                  readOnly
                  value={`${window.location.origin}/auth/google/callback`}
                />
              </div>
            </div>
          </ConfigurationPanel>
          <div className="settings-actions-row">
            <button
              type="button"
              className="settings-btn settings-btn--primary"
              onClick={async () => {
                try {
                  await updateSettings('sso', ssoConfig);
                  clearSsoConfigCache();
                  setSsoConfig((prev) => ({
                    ...prev,
                    googleSecretSaved: Boolean(prev.googleSecretSaved || prev.googleClientSecret),
                    googleClientSecret: '',
                  }));
                  navigate(`${ROUTES.SUCCESS}?type=configuration-updated`);
                } catch (err) {
                  setPageError(getErrorMessage(err, t('settings.saveSsoError')));
                }
              }}
            >
              {t('settings.saveConfiguration')}
            </button>
          </div>
        </IntegrationCard>
      )}

      {!loading && activeTab === 'teams' && (
        <IntegrationCard
          title={t('settings.teamsTitle')}
          description={t('settings.teamsDesc')}
          icon={teamsIcon}
          status={connectionStatus(teamsConfig.appStatus === 'connected')}
          actions={
            <>
              <button type="button" className="settings-btn settings-btn--secondary" onClick={handleTestTeams} disabled={testing}>
                {testing ? t('settings.testing') : t('settings.testConnection')}
              </button>
              <button type="button" className="settings-btn settings-btn--primary" onClick={handleSaveTeams}>{t('settings.saveConfiguration')}</button>
            </>
          }
        >
          <div className="settings-form-grid">
            <div className="settings-form-field settings-form-field--full">
              <label htmlFor="webhook-url" className="settings-form-label">{t('settings.webhookUrl')}</label>
              <input id="webhook-url" className="settings-form-input" value={teamsConfig.webhookUrl} onChange={(e) => setTeamsConfig((p) => ({ ...p, webhookUrl: e.target.value }))} />
            </div>
            <div className="settings-form-field">
              <label htmlFor="teams-channel" className="settings-form-label">{t('settings.notificationChannel')}</label>
              <input id="teams-channel" className="settings-form-input" value={teamsConfig.notificationChannel} onChange={(e) => setTeamsConfig((p) => ({ ...p, notificationChannel: e.target.value }))} />
            </div>
          </div>
        </IntegrationCard>
      )}

      <div className="settings-layout settings-logout-section">
        <SettingsLogoutCard />
      </div>
    </div>
  );
}

export default SystemSettingsPage;
