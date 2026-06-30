import { useState, useMemo, useEffect } from 'react';
import { PageHeader } from '../../components';
import NotificationList from '../../components/NotificationList';
import NotificationFilterBar from '../../components/NotificationFilterBar';
import { useNotifications } from '../../context/NotificationContext';
import { useTranslation } from '../../context/LanguageContext';
import NotificationNav from './NotificationNav';
import './notifications-shared.css';
import './NotificationCenterPage.css';

function NotificationCenterPage() {
  const { t } = useTranslation();
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    archiveNotification,
    ensureNotificationsLoaded,
    loading,
    error,
  } = useNotifications();
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    void ensureNotificationsLoaded();
  }, [ensureNotificationsLoaded]);

  const tabs = useMemo(
    () => [
      { id: 'all', label: t('notifications.tab.all') },
      { id: 'unread', label: t('notifications.tab.unread') },
      { id: 'teams', label: t('notifications.tab.teams') },
      { id: 'email', label: t('notifications.tab.email') },
      { id: 'in-app', label: t('notifications.tab.inApp') },
    ],
    [t],
  );

  const tabCounts = useMemo(() => ({
    all: notifications.length,
    unread: notifications.filter((n) => n.status === 'unread').length,
    teams: notifications.filter((n) => n.channel === 'teams').length,
    email: notifications.filter((n) => n.channel === 'email').length,
    'in-app': notifications.filter((n) => n.channel === 'in-app').length,
  }), [notifications]);

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (activeTab === 'unread' && n.status !== 'unread') return false;
      if (activeTab === 'teams' && n.channel !== 'teams') return false;
      if (activeTab === 'email' && n.channel !== 'email') return false;
      if (activeTab === 'in-app' && n.channel !== 'in-app') return false;
      if (search) {
        const q = search.toLowerCase();
        const haystack = `${n.title} ${n.message} ${n.module} ${n.type}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (type && n.type !== type) return false;
      if (status && n.status !== status) return false;
      if (dateFrom && n.timestamp?.slice?.(0, 10) < dateFrom) return false;
      if (dateTo && n.timestamp?.slice?.(0, 10) > dateTo) return false;
      return true;
    });
  }, [notifications, activeTab, search, type, status, dateFrom, dateTo]);

  const stats = useMemo(() => ({
    total: notifications.length,
    unread: notifications.filter((n) => n.status === 'unread').length,
    read: notifications.filter((n) => n.status === 'read').length,
    archived: notifications.filter((n) => n.status === 'archived').length,
  }), [notifications]);

  const handleMarkAllRead = () => {
    markAllAsRead();
    setActionMessage(t('notifications.markedAllRead'));
    setTimeout(() => setActionMessage(''), 3000);
  };

  const handleResetFilters = () => {
    setSearch('');
    setType('');
    setStatus('');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="notif-page notification-center-page">
      <PageHeader
        title={t('notifications.centerTitle')}
        subtitle={t('notifications.centerSubtitle')}
      />

      <NotificationNav />
      {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}

      <div className="notif-stats">
        <div className="notif-stat">
          <div className="notif-stat__value">{stats.total}</div>
          <div className="notif-stat__label">{t('notifications.stat.total')}</div>
        </div>
        <div className="notif-stat">
          <div className="notif-stat__value">{stats.unread}</div>
          <div className="notif-stat__label">{t('notifications.stat.unread')}</div>
        </div>
        <div className="notif-stat">
          <div className="notif-stat__value">{stats.read}</div>
          <div className="notif-stat__label">{t('notifications.stat.read')}</div>
        </div>
        <div className="notif-stat">
          <div className="notif-stat__value">{stats.archived}</div>
          <div className="notif-stat__label">{t('notifications.stat.archived')}</div>
        </div>
      </div>

      {actionMessage && (
        <div className="notif-success-toast" role="status">{actionMessage}</div>
      )}

      <div className="notif-tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`notif-tab ${activeTab === tab.id ? 'notif-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            <span className="notif-tab__count">{tabCounts[tab.id]}</span>
          </button>
        ))}
      </div>

      <NotificationFilterBar
        search={search}
        onSearchChange={setSearch}
        type={type}
        onTypeChange={setType}
        status={status}
        onStatusChange={setStatus}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onReset={handleResetFilters}
      />

      <div className="notif-actions">
        <button
          type="button"
          className="notif-btn notif-btn--primary"
          onClick={handleMarkAllRead}
          disabled={stats.unread === 0}
        >
          {t('notifications.markAllRead')}
        </button>
      </div>

      {loading ? (
        <p className="emp-loading">{t('notifications.loading')}</p>
      ) : (
        <NotificationList
          notifications={filtered}
          emptyMessage={t('notifications.noMatch')}
          onMarkRead={markAsRead}
          onArchive={archiveNotification}
        />
      )}
    </div>
  );
}

export default NotificationCenterPage;
