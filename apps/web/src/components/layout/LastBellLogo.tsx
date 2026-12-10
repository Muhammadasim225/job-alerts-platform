// NOTE: file name stays LastBellLogo.tsx because the snapshot-push path
// cannot delete files. Rename with `git mv` to DeadlineBellLogo.tsx during
// the direct git push that uploads the PNG assets, and update the two
// import paths (Header.tsx, jobs/[slug]/page.tsx) at the same time.
export function DeadlineBellLogo({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="48" height="48" rx="10" fill="#0B3F5C" />
      <path
        d="M24 11a7.67 7.67 0 0 0-7.67 7.67v4.47c0 1.2-.43 2.36-1.2 3.28l-1.53 1.84a1.2 1.2 0 0 0 .92 1.97h18.96a1.2 1.2 0 0 0 .92-1.97l-1.53-1.84a5.13 5.13 0 0 1-1.2-3.28V18.67A7.67 7.67 0 0 0 24 11Z"
        fill="#FFFFFF"
      />
      <path d="M20.53 32.67a3.47 3.47 0 0 0 6.93 0Z" fill="#FFFFFF" />
      <circle cx="24" cy="20" r="5.8" fill="#F59E0B" />
      <path
        d="M24 20V15.6M24 20l3.4 2.6"
        stroke="#0B3F5C"
        stroke-width="1.5"
        stroke-linecap="round"
        fill="none"
      />
      <circle cx="24" cy="20" r="1.1" fill="#0B3F5C" />
    </svg>
  );
}
