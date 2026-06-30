import RoleLoginPage from './RoleLoginPage';

function HRLoginPage() {
  return (
    <RoleLoginPage
      portalRole="hr"
      titleKey="auth.hrSignIn"
      subtitleKey="auth.hrSignInSubtitle"
    />
  );
}

export default HRLoginPage;
