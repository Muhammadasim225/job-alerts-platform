export function LastBellLogo({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 36 36"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect fill="#004465" height="36" rx="9" width="36" />
      <path
        d="M18 8.25a5.75 5.75 0 0 0-5.75 5.75v3.35c0 .9-.32 1.77-.9 2.46l-1.15 1.38a.9.9 0 0 0 .69 1.48h14.22a.9.9 0 0 0 .69-1.48l-1.15-1.38a3.85 3.85 0 0 1-.9-2.46V14A5.75 5.75 0 0 0 18 8.25Z"
        fill="#FFFFFF"
      />
      <path
        d="M15.4 24.5a2.6 2.6 0 0 0 5.2 0h-5.2Z"
        fill="#FFDDB8"
      />
      <circle cx="25.5" cy="10.5" fill="#FFB95F" r="3.5" />
    </svg>
  );
}
