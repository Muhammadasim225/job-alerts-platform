/**
 * Shared empty state (pass 4, C2). One anatomy everywhere a list can be
 * empty: visible border, centred 16px message, optional actions below.
 * Replaces the borderless / boxed / filled-tile variants.
 */
export function EmptyState({
  children,
  actions,
}: {
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="bg-surface p-6 rounded-lg border border-outline-variant text-center flex flex-col items-center gap-3">
      <p className="text-[16px] text-on-surface-variant leading-relaxed max-w-prose">{children}</p>
      {actions && (
        <div className="flex flex-wrap items-center justify-center gap-2">{actions}</div>
      )}
    </div>
  );
}
