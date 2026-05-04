/** YYYY-MM-DD at local midday avoids calendar day shifting across time zones. */
function parseCalendarDate(value: string): Date {
  const v = (value ?? "").trim();
  if (!v) return new Date(NaN);
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    return new Date(`${v}T12:00:00`);
  }
  return new Date(v);
}

/** e.g. May 5, 2026 — for stored calendar dates (YYYY-MM-DD) or parseable strings. */
export function formatLongDate(value: string): string {
  const v = (value ?? "").trim();
  if (!v) return "—";
  const d = parseCalendarDate(v);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** e.g. May 5, 2026, 3:45 PM — for ISO timestamps (createdAt, lastEditedAt, …). */
export function formatLongDateTime(value: string): string {
  const v = (value ?? "").trim();
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return value;
  const datePart = d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart}, ${timePart}`;
}
