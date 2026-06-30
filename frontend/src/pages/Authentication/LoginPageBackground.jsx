function LoginPageBackground() {
  return (
    <div className="login-page__bg" aria-hidden="true">
      <img
        className="login-page__bg-image"
        src="/images/login-workforce-bg.png"
        alt=""
        decoding="async"
        fetchPriority="low"
      />
      <div className="login-page__bg-scrim" />
      <div className="login-page__wave login-page__wave--one" />
      <div className="login-page__wave login-page__wave--two" />
      <div className="login-page__dots login-page__dots--left" />
      <div className="login-page__dots login-page__dots--right" />
    </div>
  );
}

export default LoginPageBackground;
