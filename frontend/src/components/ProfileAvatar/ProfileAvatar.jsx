import { getUserInitials } from '../../services/userProfileStore';
import './ProfileAvatar.css';

function ProfileAvatar({ name, firstName, lastName, imageUrl, className = '', size = 'md' }) {
  const initials = getUserInitials(name || '', firstName, lastName);

  if (imageUrl) {
    return (
      <img
        key={imageUrl}
        src={imageUrl}
        alt={`${name || 'User'} profile`}
        className={`profile-avatar profile-avatar--${size} profile-avatar--image ${className}`.trim()}
      />
    );
  }

  return (
    <div
      className={`profile-avatar profile-avatar--${size} profile-avatar--initials ${className}`.trim()}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export default ProfileAvatar;
