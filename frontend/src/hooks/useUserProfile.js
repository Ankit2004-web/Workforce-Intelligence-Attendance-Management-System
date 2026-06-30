import { useEffect, useState } from 'react';
import {
  getCurrentUserProfile,
  getProfilePictureUrl,
  getUserInitials,
  PROFILE_UPDATED_EVENT,
} from '../services/userProfileStore';

export function useUserProfile() {
  const [profilePictureUrl, setProfilePictureUrl] = useState(getProfilePictureUrl);
  const [user, setUser] = useState(getCurrentUserProfile);

  useEffect(() => {
    const syncProfile = () => {
      setProfilePictureUrl(getProfilePictureUrl());
      setUser(getCurrentUserProfile());
    };

    syncProfile();
    window.addEventListener(PROFILE_UPDATED_EVENT, syncProfile);
    window.addEventListener('storage', syncProfile);
    window.addEventListener('wfm:auth-updated', syncProfile);

    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, syncProfile);
      window.removeEventListener('storage', syncProfile);
      window.removeEventListener('wfm:auth-updated', syncProfile);
    };
  }, []);

  return {
    name: user.name,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    initials: getUserInitials(user.name, user.firstName, user.lastName),
    profilePictureUrl,
  };
}
