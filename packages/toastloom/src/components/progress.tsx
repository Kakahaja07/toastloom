import { cx } from "./cx";

/** `null` is an indeterminate bar. */
export function Progress({ value, className }: { value: number | null; className?: string }) {
  const clamped = value === null ? null : Math.min(100, Math.max(0, value));
  return (
    <div
      className={cx("tl-progress", className)}
      role="progressbar"
      aria-label="Progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped ?? undefined}
      data-indeterminate={clamped === null}
    >
      <div
        className="tl-progress-fill"
        style={clamped === null ? undefined : { transform: `scaleX(${clamped / 100})` }}
      />
    </div>
  );
}
