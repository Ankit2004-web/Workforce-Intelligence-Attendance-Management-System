import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components';
import SettingsCard from '../../components/SettingsCard';
import ProfilePictureUpload from '../../components/ProfilePictureUpload/ProfilePictureUpload';
import ToggleSwitch from '../../components/ToggleSwitch';
import SaveBar from '../../components/SaveBar';
import {
  THEME_OPTIONS,
  LANGUAGE_OPTIONS,
  TIMEZONE_OPTIONS,
  DEPARTMENT_OPTIONS,
  MOCK_SECURITY,
  cloneSettings,
} from '../../services/mockSettingsData';
import { getInitialProfile, saveProfileOverrides } from '../../services/userProfileStore';
import { buildCurrentUserFromSession, fetchCurrentUser } from '../../services/currentUserService';
import { updateUser } from '../../services/userService';
import { changePassword, updateProfilePicture } from '../../services/authService';
import { applyTheme } from '../../services/themeService';
import { useTranslation } from '../../context/LanguageContext';
import { updateAuthSessionUser } from '../../services/authSession';
import { getErrorMessage } from '../../services/apiUtils';
import { getAuthSession } from '../../services/authSession';
import { validateProfileForm, validatePasswordChange } from '../../utils/settingsValidation';
import { ROUTES } from '../../routes/routeConfig';
import SettingsNav from './SettingsNav';
import SettingsLogoutCard from './SettingsLogoutCard';
import './settings-shared.css';
import './ProfileSettingsPage.css';

const TAB_KEYS = [
  { id: 'personal', labelKey: 'profile.tab.personal' },
  { id: 'security', labelKey: 'profile.tab.security' },
  { id: 'preferences', labelKey: 'profile.tab.preferences' },
];

const THEME_LABEL_KEYS = {
  light: 'theme.light',
  dark: 'theme.dark',
  system: 'theme.system',
};

function mapApiUserToProfile(me) {
  const base = cloneSettings(getInitialProfile());
  const department = me.departmentName ?? me.department ?? base.department ?? '';
  return {
    ...base,
    firstName: me.firstName || base.firstName || '',
    lastName: me.lastName || base.lastName || '',
    email: me.email || base.email || '',
    phone: me.phone || base.phone || '',
    employeeId: me.employeeCode ?? me.employeeId ?? base.employeeId ?? '—',
    department: department || base.department,
    profilePictureUrl: me.profilePictureUrl ?? base.profilePictureUrl ?? null,
    timezone: me.timeZone ?? base.timezone,
  };
}

function buildBootstrapProfile() {
  return mapApiUserToProfile(buildCurrentUserFromSession());
}

function ProfileSettingsPage() {
  const navigate = useNavigate();
  const { t, language, setLanguage } = useTranslation();
  const [activeTab, setActiveTab] = useState('personal');
  const [profile, setProfile] = useState(() => cloneSettings(buildBootstrapProfile()));
  const [original, setOriginal] = useState(() => cloneSettings(buildBootstrapProfile()));
  const [userPublicId, setUserPublicId] = useState(
    () => getAuthSession()?.user?.userPublicId ?? null,
  );
  const [twoFactor, setTwoFactor] = useState(() => getInitialProfile().twoFactorEnabled ?? false);
  const [originalTwoFactor, setOriginalTwoFactor] = useState(() => getInitialProfile().twoFactorEnabled ?? false);
  const [loginActivity] = useState(() => MOCK_SECURITY.loginActivity ?? []);
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [pictureError, setPictureError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  const departmentOptions = useMemo(() => {
    const options = [...DEPARTMENT_OPTIONS];
    if (profile.department && !options.includes(profile.department)) {
      options.unshift(profile.department);
    }
    return options;
  }, [profile.department]);

  const isDirty = useMemo(
    () => JSON.stringify(profile) !== JSON.stringify(original) || twoFactor !== originalTwoFactor,
    [profile, original, twoFactor, originalTwoFactor],
  );

  const updateProfile = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
    setPageError('');
    setSaveSuccess('');
    if (key === 'theme') {
      applyTheme(value);
    }
    if (key === 'language') {
      setLanguage(value);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setPageError('');
      try {
        const me = await fetchCurrentUser();
        if (cancelled) return;

        const mapped = mapApiUserToProfile(me);

        setProfile(mapped);
        setOriginal(cloneSettings(mapped));
        saveProfileOverrides({
          profilePictureUrl: mapped.profilePictureUrl || null,
        });
        updateAuthSessionUser({ profilePictureUrl: mapped.profilePictureUrl ?? null });
        setTwoFactor(mapped.twoFactorEnabled ?? false);
        setOriginalTwoFactor(mapped.twoFactorEnabled ?? false);
        setUserPublicId(
          me.userPublicId ?? getAuthSession()?.user?.userPublicId ?? null,
        );
        applyTheme(mapped.theme);
        if (mapped.language && mapped.language !== language) {
          setLanguage(mapped.language);
        }
      } catch (err) {
        if (!cancelled) {
          const fallback = buildBootstrapProfile();
          setProfile((prev) => ({
            ...fallback,
            ...prev,
            firstName: prev.firstName || fallback.firstName,
            lastName: prev.lastName || fallback.lastName,
            email: prev.email || fallback.email,
            employeeId: prev.employeeId || fallback.employeeId,
          }));
          setPageError(getErrorMessage(err, 'Unable to load profile.'));
        }
      }
    })();
    return () => { cancelled = true; };
  }, [language, setLanguage]);

  const handlePictureChange = async (url, error = '') => {
    if (error) {
      setPictureError(error);
      return;
    }

    setPictureError('');
    updateProfile('profilePictureUrl', url);

    try {
      const synced = await updateProfilePicture(url || null);
      const savedUrl = synced.profilePictureUrl ?? synced.ProfilePictureUrl ?? url ?? null;
      updateProfile('profilePictureUrl', savedUrl);
      saveProfileOverrides({ profilePictureUrl: savedUrl });
      updateAuthSessionUser({ profilePictureUrl: savedUrl });
    } catch (err) {
      setPictureError(getErrorMessage(err, t('profile.saveError')));
    }
  };

  const handleSave = async () => {
    const validationErrors = validateProfileForm(profile);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setPageError(t('profile.fixFields'));
      if (validationErrors.firstName || validationErrors.lastName || validationErrors.email || validationErrors.phone) {
        setActiveTab('personal');
      }
      return;
    }
    setSaving(true);
    setPageError('');
    setSaveSuccess('');
    try {
      await updateProfilePicture(profile.profilePictureUrl || null);

      const roleCode = getAuthSession()?.user?.roleCode;
      const canManageUsers = roleCode === 'admin' || roleCode === 'hr';

      if (userPublicId && canManageUsers) {
        await updateUser(userPublicId, {
          firstName: profile.firstName,
          lastName: profile.lastName,
          phone: profile.phone,
        });
      }

      updateAuthSessionUser({
        name: `${profile.firstName} ${profile.lastName}`.trim(),
        firstName: profile.firstName,
        lastName: profile.lastName,
      });
      saveProfileOverrides({
        profilePictureUrl: profile.profilePictureUrl || null,
        theme: profile.theme,
        language: profile.language,
        timezone: profile.timezone,
        emailNotifications: profile.emailNotifications,
        pushNotifications: profile.pushNotifications,
        weeklyDigest: profile.weeklyDigest,
        twoFactorEnabled: twoFactor,
      });
      applyTheme(profile.theme);
      setLanguage(profile.language);
      setOriginal(cloneSettings(profile));
      setOriginalTwoFactor(twoFactor);
      setSaveSuccess(t('profile.saveSuccess'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setPageError(getErrorMessage(err, t('profile.saveError')));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setProfile(cloneSettings(original));
    setTwoFactor(originalTwoFactor);
    setPasswordForm({ current: '', newPass: '', confirm: '' });
    setErrors({});
    setPasswordErrors({});
    setPictureError('');
    setPageError('');
    setSaveSuccess('');
    applyTheme(original.theme);
    setLanguage(original.language);
  };

  const handlePasswordUpdate = async () => {
    const pwErrors = validatePasswordChange(passwordForm.current, passwordForm.newPass, passwordForm.confirm);
    if (Object.keys(pwErrors).length > 0) {
      setPasswordErrors(pwErrors);
      return;
    }
    try {
      await changePassword(passwordForm.current, passwordForm.newPass);
      setPasswordForm({ current: '', newPass: '', confirm: '' });
      setPasswordErrors({});
      navigate(`${ROUTES.SUCCESS}?type=configuration-updated`);
    } catch (err) {
      setPasswordErrors({ form: getErrorMessage(err, 'Unable to update password.') });
    }
  };

  return (
    <div className="settings-page profile-settings-page">
      <PageHeader
        title={t('profile.title')}
        subtitle={t('profile.subtitle')}
      />

      <SettingsNav />
      {pageError && <div className="auth-alert auth-alert--error" role="alert">{pageError}</div>}
      {saveSuccess && <div className="auth-alert auth-alert--success" role="status">{saveSuccess}</div>}

      <div className="settings-tabs" role="tablist">
        {TAB_KEYS.map((tab) => (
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

      {activeTab === 'personal' && (
        <SettingsCard title={t('profile.personal.title')} description={t('profile.personal.description')}>
          <ProfilePictureUpload
            firstName={profile.firstName}
            lastName={profile.lastName}
            profilePictureUrl={profile.profilePictureUrl}
            onChange={handlePictureChange}
            error={pictureError}
          />
          <div className="settings-form-grid">
            <div className="settings-form-field">
              <label htmlFor="firstName" className="settings-form-label">{t('profile.firstName')}</label>
              <input id="firstName" className={`settings-form-input ${errors.firstName ? 'settings-form-input--error' : ''}`} value={profile.firstName} onChange={(e) => updateProfile('firstName', e.target.value)} />
              {errors.firstName && <span className="settings-form-error">{errors.firstName}</span>}
            </div>
            <div className="settings-form-field">
              <label htmlFor="lastName" className="settings-form-label">{t('profile.lastName')}</label>
              <input id="lastName" className={`settings-form-input ${errors.lastName ? 'settings-form-input--error' : ''}`} value={profile.lastName} onChange={(e) => updateProfile('lastName', e.target.value)} />
              {errors.lastName && <span className="settings-form-error">{errors.lastName}</span>}
            </div>
            <div className="settings-form-field">
              <label htmlFor="email" className="settings-form-label">{t('profile.email')}</label>
              <input id="email" type="email" className={`settings-form-input ${errors.email ? 'settings-form-input--error' : ''}`} value={profile.email} onChange={(e) => updateProfile('email', e.target.value)} />
              {errors.email && <span className="settings-form-error">{errors.email}</span>}
            </div>
            <div className="settings-form-field">
              <label htmlFor="phone" className="settings-form-label">{t('profile.phone')}</label>
              <input id="phone" className={`settings-form-input ${errors.phone ? 'settings-form-input--error' : ''}`} value={profile.phone} onChange={(e) => updateProfile('phone', e.target.value)} />
              {errors.phone && <span className="settings-form-error">{errors.phone}</span>}
            </div>
            <div className="settings-form-field">
              <label htmlFor="employeeId" className="settings-form-label">{t('profile.employeeId')}</label>
              <input id="employeeId" className="settings-form-input settings-form-readonly" value={profile.employeeId} readOnly />
            </div>
            <div className="settings-form-field">
              <label htmlFor="department" className="settings-form-label">{t('profile.department')}</label>
              <select id="department" className="settings-form-select settings-form-readonly" value={profile.department} disabled aria-readonly="true">
                {departmentOptions.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </SettingsCard>
      )}

      {activeTab === 'security' && (
        <div className="settings-layout">
          <SettingsCard title={t('profile.security.passwordTitle')} description={t('profile.security.passwordDescription')}>
            {passwordErrors.form && <div className="auth-alert auth-alert--error" role="alert">{passwordErrors.form}</div>}
            <div className="settings-form-grid">
              <div className="settings-form-field settings-form-field--full">
                <label htmlFor="currentPassword" className="settings-form-label">{t('profile.security.currentPassword')}</label>
                <input id="currentPassword" type="password" className={`settings-form-input ${passwordErrors.currentPassword ? 'settings-form-input--error' : ''}`} value={passwordForm.current} onChange={(e) => setPasswordForm((p) => ({ ...p, current: e.target.value }))} />
                {passwordErrors.currentPassword && <span className="settings-form-error">{passwordErrors.currentPassword}</span>}
              </div>
              <div className="settings-form-field">
                <label htmlFor="newPassword" className="settings-form-label">{t('profile.security.newPassword')}</label>
                <input id="newPassword" type="password" className={`settings-form-input ${passwordErrors.newPassword ? 'settings-form-input--error' : ''}`} value={passwordForm.newPass} onChange={(e) => setPasswordForm((p) => ({ ...p, newPass: e.target.value }))} />
                {passwordErrors.newPassword && <span className="settings-form-error">{passwordErrors.newPassword}</span>}
              </div>
              <div className="settings-form-field">
                <label htmlFor="confirmPassword" className="settings-form-label">{t('profile.security.confirmPassword')}</label>
                <input id="confirmPassword" type="password" className={`settings-form-input ${passwordErrors.confirmPassword ? 'settings-form-input--error' : ''}`} value={passwordForm.confirm} onChange={(e) => setPasswordForm((p) => ({ ...p, confirm: e.target.value }))} />
                {passwordErrors.confirmPassword && <span className="settings-form-error">{passwordErrors.confirmPassword}</span>}
              </div>
            </div>
            <div className="settings-actions-row">
              <button type="button" className="settings-btn settings-btn--primary" onClick={handlePasswordUpdate}>{t('profile.security.updatePassword')}</button>
            </div>
          </SettingsCard>

          <SettingsCard title={t('profile.security.twoFactorTitle')} description={t('profile.security.twoFactorDescription')}>
            <ToggleSwitch
              id="two-factor"
              label={t('profile.security.twoFactorLabel')}
              description={t('profile.security.twoFactorHint')}
              checked={twoFactor}
              onChange={setTwoFactor}
            />
          </SettingsCard>

          <SettingsCard title={t('profile.security.loginActivityTitle')} description={t('profile.security.loginActivityDescription')}>
            <ul className="settings-activity-list">
              {loginActivity.length === 0 ? (
                <li className="settings-activity-item">{t('profile.security.noLoginActivity')}</li>
              ) : loginActivity.map((entry, i) => (
                <li key={i} className={`settings-activity-item ${entry.status === 'failed' ? 'settings-activity-item--failed' : ''}`}>
                  <div>
                    <span className="settings-activity-device">{entry.device}</span>
                    <span className="settings-activity-meta">{entry.location}</span>
                  </div>
                  <span className="settings-activity-meta">
                    {new Date(entry.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    {entry.status === 'failed' && ` · ${t('profile.security.loginFailed')}`}
                  </span>
                </li>
              ))}
            </ul>
          </SettingsCard>
        </div>
      )}

      {activeTab === 'preferences' && (
        <SettingsCard title={t('profile.preferences.title')} description={t('profile.preferences.description')}>
          <div className="settings-form-grid">
            <div className="settings-form-field">
              <label htmlFor="theme" className="settings-form-label">{t('profile.preferences.theme')}</label>
              <select id="theme" className="settings-form-select" value={profile.theme} onChange={(e) => updateProfile('theme', e.target.value)}>
                {THEME_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{t(THEME_LABEL_KEYS[o.value] ?? o.label)}</option>
                ))}
              </select>
            </div>
            <div className="settings-form-field">
              <label htmlFor="language" className="settings-form-label">{t('profile.preferences.language')}</label>
              <select id="language" className="settings-form-select" value={profile.language} onChange={(e) => updateProfile('language', e.target.value)}>
                {LANGUAGE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="settings-form-field settings-form-field--full">
              <label htmlFor="timezone" className="settings-form-label">{t('profile.preferences.timezone')}</label>
              <select id="timezone" className="settings-form-select" value={profile.timezone} onChange={(e) => updateProfile('timezone', e.target.value)}>
                {TIMEZONE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div className="profile-settings-page__notif-section">
            <h4 className="profile-settings-page__notif-title">{t('profile.preferences.notificationsTitle')}</h4>
            <ToggleSwitch id="email-notif" label={t('profile.preferences.emailNotifications')} checked={profile.emailNotifications} onChange={(v) => updateProfile('emailNotifications', v)} />
            <ToggleSwitch id="push-notif" label={t('profile.preferences.pushNotifications')} checked={profile.pushNotifications} onChange={(v) => updateProfile('pushNotifications', v)} />
            <ToggleSwitch id="digest-notif" label={t('profile.preferences.weeklyDigest')} description={t('profile.preferences.weeklyDigestHint')} checked={profile.weeklyDigest} onChange={(v) => updateProfile('weeklyDigest', v)} />
          </div>
        </SettingsCard>
      )}

      <div className="settings-layout settings-logout-section">
        <SettingsLogoutCard />
      </div>

      <SaveBar visible={isDirty} onSave={handleSave} onReset={handleReset} saving={saving} />
    </div>
  );
}

export default ProfileSettingsPage;
