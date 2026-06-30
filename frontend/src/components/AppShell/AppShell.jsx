import Sidebar from '../Sidebar/Sidebar';
import TopNav from '../TopNav/TopNav';
import './AppShell.css';

function AppShell({ children, sidebarOpen, onToggleSidebar }) {
  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={onToggleSidebar} />
      {sidebarOpen && (
        <div
          className="app-shell__overlay"
          onClick={onToggleSidebar}
          aria-hidden="true"
        />
      )}
      <div className="app-shell__main">
        <TopNav onMenuToggle={onToggleSidebar} />
        <main className="app-shell__content">{children}</main>
      </div>
    </div>
  );
}

export default AppShell;
