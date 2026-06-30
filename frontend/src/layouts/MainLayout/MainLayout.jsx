import { useCallback, useState } from 'react';
import { Outlet } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import { NotificationProvider } from '../../context/NotificationContext';

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  return (
    <NotificationProvider>
      <AppShell sidebarOpen={sidebarOpen} onToggleSidebar={handleToggleSidebar}>
        <Outlet />
      </AppShell>
    </NotificationProvider>
  );
}

export default MainLayout;
