import { Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  canAccessPath,
  getDashboardRouteForRole,
  getCurrentRoleCode,
} from '../config/roleAccess';
import { isAuthenticated } from '../services/authSession';
import { ROUTES } from './routeConfig';

function RoleAccessGuard() {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />;
  }

  const roleCode = getCurrentRoleCode() ?? 'employee';

  if (!canAccessPath(location.pathname, roleCode)) {
    return (
      <Navigate
        to={getDashboardRouteForRole(roleCode)}
        replace
        state={{ accessDenied: true }}
      />
    );
  }

  return <Outlet />;
}

export default RoleAccessGuard;
