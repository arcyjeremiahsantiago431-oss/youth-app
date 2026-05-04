/**
 * Shared classes for required-field validation UX (red border + focus ring).
 */

const baseInput =
  "w-full rounded-lg border bg-white text-sm outline-none transition";

const normal = "border-slate-300 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30";
const invalid =
  "border-rose-500 text-slate-900 focus:border-rose-600 focus:ring-2 focus:ring-rose-500/25";

/** Single-line inputs and full-width selects (default height). */
export function fieldControlClass(invalidState: boolean, className = ""): string {
  return `h-11 px-3 ${baseInput} ${invalidState ? invalid : normal} ${className}`.trim();
}

/** Textareas and multi-line fields. */
export function fieldTextareaClass(invalidState: boolean, className = ""): string {
  return `px-3 py-2 ${baseInput} ${invalidState ? invalid : normal} ${className}`.trim();
}

/** Shorter controls (filters, toolbar selects). */
export function fieldControlCompactClass(invalidState: boolean, className = ""): string {
  return `rounded-lg border bg-white text-sm outline-none transition ${
    invalidState ? invalid : normal
  } ${className}`.trim();
}
