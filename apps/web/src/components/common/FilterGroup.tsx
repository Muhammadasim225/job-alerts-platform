import { Check } from "lucide-react";

/**
 * Shared filter group + pill (pass 4, C1/S2). One model for every filter
 * surface: label on its own line above the pills (never inline in the wrap,
 * never pushed to the opposite edge), one pill shape (rounded-full), active
 * state = filled + check + aria-pressed (never colour alone), counts stay
 * inside the label text the caller passes.
 */
export function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2" role="group" aria-label={label}>
      <span className="text-[14px] font-semibold text-on-surface">{label}</span>
      <div className="flex flex-wrap gap-2 items-center">{children}</div>
    </div>
  );
}

export function FilterPill({
  active,
  onClick,
  disabled,
  children,
}: {
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`px-4 h-11 min-h-[44px] rounded-full border text-[14px] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        active
          ? "bg-primary border-primary text-on-primary"
          : "bg-surface border-outline-variant text-on-surface hover:border-primary hover:text-primary"
      }`}
    >
      {active && <Check aria-hidden="true" className="w-4 h-4 shrink-0" />}
      <span>{children}</span>
    </button>
  );
}
