import { createContext, useContext, useState, useMemo, useCallback, useRef, useEffect } from 'react';
import {
  DEFAULT_PREFERENCES,
  clonePreferences,
} from '../services/mockNotificationData';
import {
  fetchMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  archiveNotificationById,
  fetchNotificationPreferences,
  updateNotificationPreferences,
} from '../services/notificationService';
import { getErrorMessage } from '../services/apiUtils';
import { getAuthSession } from '../services/authSession';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [preferences, setPreferences] = useState(() => clonePreferences(DEFAULT_PREFERENCES));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const notificationsLoadedRef = useRef(false);
  const preferencesLoadedRef = useRef(false);
  const notificationsLoadingRef = useRef(null);
  const preferencesLoadingRef = useRef(null);

  const refreshNotifications = useCallback(async () => {
    if (!getAuthSession()?.token) {
      return [];
    }

    try {
      const items = await fetchMyNotifications();
      setNotifications(items);
      notificationsLoadedRef.current = true;
      setError('');
      return items;
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load notifications.'));
      return [];
    }
  }, []);

  const ensureNotificationsLoaded = useCallback(async () => {
    if (notificationsLoadedRef.current) {
      return;
    }

    if (!notificationsLoadingRef.current) {
      notificationsLoadingRef.current = (async () => {
        setLoading(true);
        try {
          return await refreshNotifications();
        } finally {
          setLoading(false);
          notificationsLoadingRef.current = null;
        }
      })();
    }

    return notificationsLoadingRef.current;
  }, [refreshNotifications]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') {
        void refreshNotifications();
      }
    };
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [refreshNotifications]);

  const ensurePreferencesLoaded = useCallback(async () => {
    if (preferencesLoadedRef.current) {
      return;
    }

    if (!preferencesLoadingRef.current) {
      preferencesLoadingRef.current = (async () => {
        try {
          const preferenceData = await fetchNotificationPreferences();
          const resolved = preferenceData && Object.keys(preferenceData).length > 0
            ? preferenceData
            : clonePreferences(DEFAULT_PREFERENCES);
          setPreferences(resolved);
          preferencesLoadedRef.current = true;
          return resolved;
        } catch (err) {
          setError(getErrorMessage(err, 'Unable to load notification preferences.'));
          throw err;
        } finally {
          preferencesLoadingRef.current = null;
        }
      })();
    }

    return preferencesLoadingRef.current;
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.status === 'unread').length,
    [notifications],
  );

  const recentNotifications = useMemo(
    () =>
      [...notifications]
        .filter((n) => n.status !== 'archived')
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5),
    [notifications],
  );

  const markAsRead = useCallback(async (id) => {
    const target = notifications.find((entry) => entry.id === id);
    if (target?.isActionItem) {
      return;
    }

    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, status: 'read' } : n)));
    try {
      await markNotificationRead(id);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to mark notification as read.'));
    }
  }, [notifications]);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) =>
      prev.map((n) => (n.status === 'unread' ? { ...n, status: 'read' } : n)),
    );
    try {
      await markAllNotificationsRead();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to mark all notifications as read.'));
    }
  }, []);

  const archiveNotification = useCallback(async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, status: 'archived' } : n)),
    );
    try {
      await archiveNotificationById(id);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to archive notification.'));
    }
  }, []);

  const addManagerNotification = useCallback((notification) => {
    notificationsLoadedRef.current = true;
    setNotifications((prev) => [notification, ...prev]);
  }, []);

  const updatePreference = useCallback((section, itemId, channel, value) => {
    setError('');
    setPreferences((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        items: prev[section].items.map((item) =>
          item.id === itemId ? { ...item, [channel]: value } : item,
        ),
      },
    }));
  }, []);

  const savePreferences = useCallback(async () => {
    try {
      await ensurePreferencesLoaded();
      const updated = await updateNotificationPreferences(preferences);
      setPreferences(updated);
      preferencesLoadedRef.current = true;
      setError('');
      return true;
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save notification preferences.'));
      return false;
    }
  }, [ensurePreferencesLoaded, preferences]);

  const resetPreferences = useCallback(() => {
    const defaults = clonePreferences(DEFAULT_PREFERENCES);
    setPreferences(defaults);
    setError('');
  }, []);

  const value = useMemo(
    () => ({
      notifications,
      preferences,
      loading,
      error,
      unreadCount,
      recentNotifications,
      ensureNotificationsLoaded,
      refreshNotifications,
      ensurePreferencesLoaded,
      markAsRead,
      markAllAsRead,
      archiveNotification,
      addManagerNotification,
      updatePreference,
      savePreferences,
      resetPreferences,
    }),
    [
      notifications,
      preferences,
      loading,
      error,
      unreadCount,
      recentNotifications,
      ensureNotificationsLoaded,
      refreshNotifications,
      ensurePreferencesLoaded,
      markAsRead,
      markAllAsRead,
      archiveNotification,
      addManagerNotification,
      updatePreference,
      savePreferences,
      resetPreferences,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return ctx;
}
