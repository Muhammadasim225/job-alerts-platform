"use client";

import { forwardRef } from "react";

/**
 * Single-input OTP (de-slop pass 3). One real input — not six boxes — so
 * paste, email/SMS autofill (autocomplete="one-time-code") and screen
 * readers all work. Letter-spacing gives the segmented look without
 * breaking any of that. Value is always digits only, max 6.
 */
export const OtpInput = forwardRef<
  HTMLInputElement,
  {
    id: string;
    value: string;
    onChange: (digits: string) => void;
    error?: boolean;
    describedBy?: string;
    autoFocus?: boolean;
  }
>(function OtpInput({ id, value, onChange, error, describedBy, autoFocus }, ref) {
  return (
    <input
      ref={ref}
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      autoFocus={autoFocus}
      maxLength={6}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
      aria-invalid={error || undefined}
      aria-describedby={describedBy}
      placeholder="------"
      className="w-full h-12 text-center tabular-nums text-[20px] font-bold tracking-[0.5em] indent-[0.5em] text-primary bg-surface-container-low rounded-lg border border-outline-variant placeholder:text-on-surface-variant focus:outline-none"
    />
  );
});
