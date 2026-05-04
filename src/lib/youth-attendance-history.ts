import type {
  AttendanceStatus,
  MinistryEvent,
} from "@/context/ministry-events-context";

export type EventAttendanceRow = {
  event: MinistryEvent;
  /** `null` when no roll has been saved yet for this event. */
  status: AttendanceStatus | null;
};

export function buildYouthAttendanceHistory(
  youthId: string,
  eventsNewestFirst: MinistryEvent[],
  rolls: Record<string, Record<string, AttendanceStatus>>,
): EventAttendanceRow[] {
  return eventsNewestFirst.map((event) => {
    const roll = rolls[event.id];
    if (!roll) return { event, status: null };
    const s = roll[youthId];
    return { event, status: s === undefined ? "absent" : s };
  });
}

export function summarizeYouthAttendance(rows: EventAttendanceRow[]) {
  const recorded = rows.filter((r) => r.status !== null);
  const present = recorded.filter((r) => r.status === "present").length;
  const late = recorded.filter((r) => r.status === "late").length;
  const absent = recorded.filter((r) => r.status === "absent").length;
  const excused = recorded.filter((r) => r.status === "excused").length;
  const here = present + late;
  const totalEventsListed = rows.length;
  const recordedCount = recorded.length;
  const rate =
    recordedCount > 0 ? Math.round((here / recordedCount) * 100) : null;
  return {
    present,
    late,
    absent,
    excused,
    here,
    totalEventsListed,
    recordedCount,
    rate,
  };
}
