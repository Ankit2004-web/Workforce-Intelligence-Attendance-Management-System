import RoleLoginPage from './RoleLoginPage';

function AdminLoginPage() {
  return (
    <RoleLoginPage
      portalRole="admin"
      titleKey="auth.adminSignIn"
      subtitleKey="auth.adminSignInSubtitle"
    />
  );
}

export default AdminLoginPage;
