import RoleLoginPage from './RoleLoginPage';

function EmployeeLoginPage() {
  return (
    <RoleLoginPage
      portalRole="employee"
      titleKey="auth.employeeSignIn"
      subtitleKey="auth.employeeSignInSubtitle"
    />
  );
}

export default EmployeeLoginPage;
