import { Outlet } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants';
import AppLogo from '../../components/AppLogo/AppLogo';
import './AuthLayout.css';

function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-layout__panel auth-layout__panel--brand">
        <div className="auth-layout__brand">
          <AppLogo size="lg" className="auth-layout__logo" />
          <h1 className="auth-layout__title">{APP_NAME}</h1>
          <p className="auth-layout__subtitle">
            Enterprise Attendance Management System
          </p>
        </div>
      </div>
      <div className="auth-layout__panel auth-layout__panel--form">
        <Outlet />
      </div>
    </div>
  );
}

export default AuthLayout;
