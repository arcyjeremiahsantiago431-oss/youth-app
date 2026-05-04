import type { AttendanceStatus } from "@/context/ministry-events-context";

function isHere(s: AttendanceStatus | undefined): boolean {
  return s === "present" || s === "late";
}

function isMiss(s: AttendanceStatus | undefined): boolean {
  return s === "absent";
}

/**
 * Derives Active vs Follow-up from recent event rolls (newest first).
 * Returns null if there is not enough signal to change the stored status.
 */
export function computeAttendanceDrivenStatus(
  youthId: string,
  eventsNewestFirst: { id: string }[],
  rolls: Record<string, Record<string, AttendanceStatus>>,
): "Active" | "Follow-up" | null {
  const history: AttendanceStatus[] = [];
  for (const ev of eventsNewestFirst) {
    const roll = rolls[ev.id];
    if (!roll || !(youthId in roll)) continue;
    history.push(roll[youthId] ?? "absent");
  }

  if (history.length === 0) return null;

  let consecutiveMisses = 0;
  for (const s of history) {
    if (isMiss(s)) consecutiveMisses += 1;
    else break;
  }
  if (consecutiveMisses >= 2) return "Follow-up";

  const window = history.slice(0, 5);
  if (window.length >= 3) {
    const absents = window.filter((s) => isMiss(s)).length;
    const ratio = absents / window.length;
    if (absents >= 3 || (absents >= 2 && ratio >= 0.5)) return "Follow-up";
  }

  const look = Math.min(3, history.length);
  const recent = history.slice(0, look);
  if (recent.length >= 2 && recent.every((s) => isHere(s))) return "Active";
  if (recent.length === 1 && isHere(recent[0])) return "Active";

  return null;
}

export function getYouthStatusFromAttendance(
  youthId: string,
  attendanceStatusAuto: boolean,
  storedStatus: "Active" | "Follow-up" | "New" | "Inactive",
  eventsNewestFirst: { id: string }[],
  rolls: Record<string, Record<string, AttendanceStatus>>,
): "Active" | "Follow-up" | "New" | "Inactive" {
  if (!attendanceStatusAuto || storedStatus === "New" || storedStatus === "Inactive") {
    return storedStatus;
  }
  const derived = computeAttendanceDrivenStatus(youthId, eventsNewestFirst, rolls);
  if (derived === null) return storedStatus;
  return derived;
}
