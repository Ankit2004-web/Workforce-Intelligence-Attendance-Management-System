import RoleLoginPage from './RoleLoginPage';

function ManagerLoginPage() {
  return (
    <RoleLoginPage
      portalRole="manager"
      titleKey="auth.managerSignIn"
      subtitleKey="auth.managerSignInSubtitle"
    />
  );
}

export default ManagerLoginPage;
