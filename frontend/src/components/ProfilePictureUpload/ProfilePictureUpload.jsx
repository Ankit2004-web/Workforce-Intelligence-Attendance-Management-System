import { useRef } from 'react';
import ProfileAvatar from '../ProfileAvatar/ProfileAvatar';
import { useTranslation } from '../../context/LanguageContext';
import './ProfilePictureUpload.css';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 2 * 1024 * 1024;

function ProfilePictureUpload({
  firstName,
  lastName,
  profilePictureUrl,
  onChange,
  error,
}) {
  const { t } = useTranslation();
  const fileInputRef = useRef(null);
  const displayName = `${firstName || ''} ${lastName || ''}`.trim() || t('enum.role.employee');

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      onChange(null, t('profile.imageTypeError'));
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      onChange(null, t('profile.imageSizeError'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => onChange(reader.result, '');
    reader.onerror = () => onChange(null, t('profile.imageReadError'));
    reader.readAsDataURL(file);
  };

  const handleRemove = () => onChange(null, '');

  return (
    <div className="profile-picture-upload">
      <ProfileAvatar
        name={displayName}
        firstName={firstName}
        lastName={lastName}
        imageUrl={profilePictureUrl}
        size="lg"
        className="profile-picture-upload__preview"
      />

      <div className="profile-picture-upload__content">
        <h4 className="profile-picture-upload__title">{t('profile.pictureTitle')}</h4>
        <p className="profile-picture-upload__hint">
          {t('profile.pictureHint')}
        </p>

        <div className="profile-picture-upload__actions">
          <button
            type="button"
            className="settings-btn settings-btn--primary"
            onClick={() => fileInputRef.current?.click()}
          >
            {profilePictureUrl ? t('profile.changePhoto') : t('profile.uploadPhoto')}
          </button>
          {profilePictureUrl && (
            <button
              type="button"
              className="settings-btn settings-btn--secondary"
              onClick={handleRemove}
            >
              {t('profile.removePhoto')}
            </button>
          )}
        </div>

        {error && <span className="settings-form-error">{error}</span>}

        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="profile-picture-upload__input"
          onChange={handleFileSelect}
          aria-label={t('profile.uploadAriaLabel')}
        />
      </div>
    </div>
  );
}

export default ProfilePictureUpload;
