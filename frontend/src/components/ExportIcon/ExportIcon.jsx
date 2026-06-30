function ExportIcon({ size = 16, className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <polyline points="7 11 12 16 17 11" />
      <path d="M5 19h14" />
    </svg>
  );
}

export default ExportIcon;
