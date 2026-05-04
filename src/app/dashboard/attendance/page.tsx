"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import AppShell from "@/components/dashboard/app-shell";

type ActivityType = "Fellowship" | "Huddle" | "Party" | "General";
type AttendanceStatus = "present" | "absent" | "late" | "excused";
type AttendanceMainTab = "events" | "roll" | "overview";

type YouthRoster = { id: string; name: string };

type AttendanceEvent = {
  id: string;
  name: string;
  date: string;
  activity: ActivityType;
  notes: string;
  createdAt: string;
};

const activityOptions: ActivityType[] = [
  "Fellowship",
  "Huddle",
  "Party",
  "General",
];

const activityAccent: Record<ActivityType, string> = {
  Fellowship: "border-brand-blue/35 bg-brand-blue/5 text-brand-blue",
  Huddle: "border-brand-maroon/35 bg-brand-maroon/5 text-brand-maroon",
  Party: "border-brand-yellow/60 bg-brand-yellow/15 text-slate-900",
  General: "border-slate-300 bg-slate-50 text-slate-700",
};

const statusOptions: { value: AttendanceStatus; label: string }[] = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "excused", label: "Excused" },
];

const MOCK_ROSTER: YouthRoster[] = [
  { id: "y1", name: "Andrea Santos" },
  { id: "y2", name: "Joshua Reyes" },
  { id: "y3", name: "Mika Cruz" },
  { id: "y4", name: "Nathan Dela Cruz" },
  { id: "y5", name: "Sample Youth E" },
];

const todayDateString = () => new Date().toISOString().split("T")[0];

const normalizeRollSearch = (q: string) => q.trim().toLowerCase();

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const defaultRoll = (): Record<string, AttendanceStatus> => {
  const roll: Record<string, AttendanceStatus> = {};
  MOCK_ROSTER.forEach((y) => {
    roll[y.id] = "absent";
  });
  return roll;
};

function statsFromRoll(roll: Record<string, AttendanceStatus>) {
  const total = MOCK_ROSTER.length;
  const present = MOCK_ROSTER.filter((y) => roll[y.id] === "present").length;
  const late = MOCK_ROSTER.filter((y) => roll[y.id] === "late").length;
  const excused = MOCK_ROSTER.filter((y) => roll[y.id] === "excused").length;
  const absent = MOCK_ROSTER.filter((y) => roll[y.id] === "absent").length;
  const here = present + late;
  const rate = total > 0 ? Math.round((here / total) * 100) : 0;
  return { total, present, late, excused, absent, here, rate };
}

export default function AttendancePage() {
  const [mainTab, setMainTab] = useState<AttendanceMainTab>("events");
  const [events, setEvents] = useState<AttendanceEvent[]>([]);
  const [rolls, setRolls] = useState<Record<string, Record<string, AttendanceStatus>>>(
    {},
  );

  const [eventNameInput, setEventNameInput] = useState("");
  const [eventDateInput, setEventDateInput] = useState(todayDateString());
  const [eventActivityInput, setEventActivityInput] =
    useState<ActivityType>("General");
  const [eventNotesInput, setEventNotesInput] = useState("");

  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [rollSearchQuery, setRollSearchQuery] = useState("");

  const sortedEvents = useMemo(
    () =>
      [...events].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      ),
    [events],
  );

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId],
  );

  const rollForSelected = useMemo(() => {
    if (!selectedEventId) return null;
    return rolls[selectedEventId] ?? defaultRoll();
  }, [rolls, selectedEventId]);

  const statsForEvent = (eventId: string) =>
    statsFromRoll(rolls[eventId] ?? defaultRoll());

  const avgAttendanceRate = useMemo(() => {
    if (events.length === 0) return 0;
    const sum = events.reduce(
      (acc, ev) => acc + statsFromRoll(rolls[ev.id] ?? defaultRoll()).rate,
      0,
    );
    return Math.round(sum / events.length);
  }, [events, rolls]);

  const bestEvent = useMemo(() => {
    if (events.length === 0) return null;
    let best = events[0];
    let bestRate = statsFromRoll(rolls[best.id] ?? defaultRoll()).rate;
    events.forEach((ev) => {
      const r = statsFromRoll(rolls[ev.id] ?? defaultRoll()).rate;
      if (r > bestRate) {
        bestRate = r;
        best = ev;
      }
    });
    return { event: best, rate: bestRate };
  }, [events, rolls]);

  const rollSummary = useMemo(() => {
    if (!selectedEventId || !rollForSelected) return null;
    return statsFromRoll(rollForSelected);
  }, [selectedEventId, rollForSelected]);

  const filteredRoster = useMemo(() => {
    const q = normalizeRollSearch(rollSearchQuery);
    if (!q) return MOCK_ROSTER;
    return MOCK_ROSTER.filter((y) => y.name.toLowerCase().includes(q));
  }, [rollSearchQuery]);

  const scrollToFirstRosterMatch = () => {
    if (filteredRoster.length === 0) return;
    const first = filteredRoster[0];
    document
      .getElementById(`roll-row-${first.id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const onRollSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      scrollToFirstRosterMatch();
    }
  };

  const addEvent = () => {
    const name = eventNameInput.trim();
    if (!name) return;
    const id = `evt-${Date.now()}`;
    const now = new Date().toISOString();
    const newEvent: AttendanceEvent = {
      id,
      name,
      date: eventDateInput || todayDateString(),
      activity: eventActivityInput,
      notes: eventNotesInput.trim(),
      createdAt: now,
    };
    setEvents((e) => [newEvent, ...e]);
    setRolls((r) => ({ ...r, [id]: defaultRoll() }));
    setEventNameInput("");
    setEventDateInput(todayDateString());
    setEventActivityInput("General");
    setEventNotesInput("");
    setSelectedEventId(id);
    setRollSearchQuery("");
    setMainTab("roll");
  };

  const deleteEvent = (id: string) => {
    if (!window.confirm("Delete this event and its attendance?")) return;
    setEvents((e) => e.filter((ev) => ev.id !== id));
    setRolls((r) => {
      const next = { ...r };
      delete next[id];
      return next;
    });
    if (selectedEventId === id) {
      setSelectedEventId("");
      setRollSearchQuery("");
    }
  };

  const setStatus = (youthId: string, status: AttendanceStatus) => {
    if (!selectedEventId) return;
    setRolls((r) => {
      const current = { ...(r[selectedEventId] ?? defaultRoll()) };
      current[youthId] = status;
      return { ...r, [selectedEventId]: current };
    });
  };

  const markAllPresent = () => {
    if (!selectedEventId) return;
    const next: Record<string, AttendanceStatus> = {};
    MOCK_ROSTER.forEach((y) => {
      next[y.id] = "present";
    });
    setRolls((r) => ({ ...r, [selectedEventId]: next }));
  };

  const resetRoll = () => {
    if (!selectedEventId) return;
    if (!window.confirm("Reset all youth on this roll to Absent?")) return;
    setRolls((r) => ({ ...r, [selectedEventId]: defaultRoll() }));
  };

  const tabClass = (active: boolean, disabled?: boolean) =>
    `h-10 rounded-lg px-4 text-sm font-medium transition ${
      disabled
        ? "cursor-not-allowed border border-slate-200 bg-slate-50 text-slate-400"
        : active
          ? "bg-brand-blue text-white shadow-soft"
          : "border border-slate-300 bg-white text-slate-700 hover:border-brand-blue hover:text-brand-blue"
    }`;

  const btnPrimary =
    "inline-flex h-11 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue";
  const btnGhost =
    "inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue";

  return (
    <AppShell
      title="Attendance"
      subtitle="Christ Young Ambassador Ministry — schedule gatherings, take roll, and review turnout."
    >
      <section className="glass-card p-3 sm:p-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          Workflow
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMainTab("events")}
            className={tabClass(mainTab === "events")}
          >
            1 · Events
          </button>
          <button
            type="button"
            onClick={() => setMainTab("roll")}
            className={tabClass(mainTab === "roll", events.length === 0)}
            disabled={events.length === 0}
          >
            2 · Take roll
          </button>
          <button
            type="button"
            onClick={() => setMainTab("overview")}
            className={tabClass(mainTab === "overview", events.length === 0)}
            disabled={events.length === 0}
          >
            3 · Overview
          </button>
        </div>
        {events.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            Save your first event to unlock Take roll and Overview.
          </p>
        ) : null}
      </section>

      {mainTab === "events" && (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Events</p>
              <p className="mt-2 text-2xl font-semibold text-brand-blue">{events.length}</p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Roster (demo)</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {MOCK_ROSTER.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Matches Youth page sample names.</p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Avg attendance</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-700">
                {events.length > 0 ? `${avgAttendanceRate}%` : "—"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Across saved events (present + late).
              </p>
            </article>
          </section>

          <section className="glass-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">New event</h2>
            <p className="mt-1 text-sm text-slate-500">
              Same activity labels as Finance (Fellowship / Huddle / Party / General). Full
              roster sync comes with Firebase + Youth directory.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 sm:col-span-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Event name
                </span>
                <input
                  type="text"
                  value={eventNameInput}
                  onChange={(e) => setEventNameInput(e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none ring-brand-blue transition focus:border-brand-blue focus:ring-2"
                  placeholder="e.g. Sunday Youth Service"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Date
                </span>
                <input
                  type="date"
                  value={eventDateInput}
                  onChange={(e) => setEventDateInput(e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none ring-brand-blue transition focus:border-brand-blue focus:ring-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Activity
                </span>
                <select
                  value={eventActivityInput}
                  onChange={(e) =>
                    setEventActivityInput(e.target.value as ActivityType)
                  }
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none ring-brand-blue transition focus:border-brand-blue focus:ring-2"
                >
                  {activityOptions.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Notes (optional)
                </span>
                <input
                  type="text"
                  value={eventNotesInput}
                  onChange={(e) => setEventNotesInput(e.target.value)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none ring-brand-blue transition focus:border-brand-blue focus:ring-2"
                  placeholder="Venue, speaker, reminders…"
                />
              </label>
            </div>
            <div className="mt-4">
              <button type="button" onClick={addEvent} className={btnPrimary}>
                Save event and go to roll
              </button>
            </div>
          </section>

          <section className="glass-card overflow-hidden p-0">
            <div className="border-b border-slate-200 bg-white/60 px-5 py-4 sm:px-6">
              <h2 className="text-lg font-semibold text-slate-900">Your events</h2>
            </div>
            <div className="p-5 sm:p-6">
              {sortedEvents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-10 text-center">
                  <p className="text-sm font-medium text-slate-800">No events yet</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Add a gathering above to start tracking attendance for CYAM.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {sortedEvents.map((ev) => {
                    const s = statsForEvent(ev.id);
                    return (
                      <li
                        key={ev.id}
                        className="flex flex-col gap-4 rounded-xl2 border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-slate-900">{ev.name}</p>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${activityAccent[ev.activity]}`}
                            >
                              {ev.activity}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-600">{ev.date}</p>
                          {ev.notes ? (
                            <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                              {ev.notes}
                            </p>
                          ) : null}
                          <div className="mt-3 flex flex-wrap items-center gap-3">
                            <div className="h-2 w-full max-w-[200px] overflow-hidden rounded-full bg-slate-200 sm:w-40">
                              <div
                                className="h-full rounded-full bg-emerald-500 transition-all"
                                style={{ width: `${s.rate}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium text-slate-600">
                              Here {s.here}/{s.total} ({s.rate}%)
                            </span>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEventId(ev.id);
                              setRollSearchQuery("");
                              setMainTab("roll");
                            }}
                            className={btnGhost}
                          >
                            Take roll
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEvent(ev.id)}
                            className="inline-flex h-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 text-sm font-medium text-rose-800 transition hover:bg-rose-100"
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </>
      )}

      {mainTab === "roll" && events.length > 0 && (
        <section className="glass-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Take roll</h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose the event, then tap a status for each youth. &quot;Here&quot; counts
            Present + Late.
          </p>

          <label className="mt-4 block max-w-xl space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Event
            </span>
            <select
              value={selectedEventId}
              onChange={(e) => {
                setSelectedEventId(e.target.value);
                setRollSearchQuery("");
              }}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none ring-brand-blue transition focus:border-brand-blue focus:ring-2"
            >
              <option value="">Select event…</option>
              {sortedEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name} — {ev.date}
                </option>
              ))}
            </select>
          </label>

          {selectedEvent && rollForSelected && rollSummary && (
            <>
              <div className="mt-5 rounded-xl2 border border-slate-200 bg-gradient-to-r from-brand-maroon/5 via-brand-yellow/10 to-brand-blue/5 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-base font-semibold text-slate-900">
                      {selectedEvent.name}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      <span
                        className={`mr-2 inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${activityAccent[selectedEvent.activity]}`}
                      >
                        {selectedEvent.activity}
                      </span>
                      {selectedEvent.date}
                    </p>
                    {selectedEvent.notes ? (
                      <p className="mt-2 text-sm text-slate-500">{selectedEvent.notes}</p>
                    ) : null}
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Here so far
                    </p>
                    <p className="text-2xl font-bold text-brand-blue">{rollSummary.rate}%</p>
                    <p className="text-xs text-slate-500">
                      {rollSummary.here} of {rollSummary.total}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-lg bg-white/90 px-3 py-2 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Present</p>
                    <p className="text-lg font-semibold text-emerald-700">
                      {rollSummary.present}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white/90 px-3 py-2 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Late</p>
                    <p className="text-lg font-semibold text-amber-700">{rollSummary.late}</p>
                  </div>
                  <div className="rounded-lg bg-white/90 px-3 py-2 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Excused</p>
                    <p className="text-lg font-semibold text-brand-blue">
                      {rollSummary.excused}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white/90 px-3 py-2 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Absent</p>
                    <p className="text-lg font-semibold text-slate-700">
                      {rollSummary.absent}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={markAllPresent} className={btnGhost}>
                    Mark all present
                  </button>
                  <button
                    type="button"
                    onClick={resetRoll}
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-600 transition hover:border-rose-300 hover:text-rose-800"
                  >
                    Reset all to absent
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <label className="block min-w-0 flex-1 max-w-md space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Find youth
                  </span>
                  <input
                    type="search"
                    value={rollSearchQuery}
                    onChange={(e) => setRollSearchQuery(e.target.value)}
                    onKeyDown={onRollSearchKeyDown}
                    placeholder="Search by name…"
                    aria-describedby="roll-search-hint"
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none ring-brand-blue transition focus:border-brand-blue focus:ring-2"
                  />
                  <span id="roll-search-hint" className="block text-xs text-slate-500">
                    Filters the list below. Press Enter to scroll to the first match.
                  </span>
                </label>
                <button
                  type="button"
                  onClick={scrollToFirstRosterMatch}
                  disabled={filteredRoster.length === 0}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Jump to match
                </button>
              </div>
              {normalizeRollSearch(rollSearchQuery) && (
                <p className="mt-2 text-sm text-slate-600">
                  Showing{" "}
                  <span className="font-semibold text-slate-900">
                    {filteredRoster.length}
                  </span>{" "}
                  of {MOCK_ROSTER.length}
                  {filteredRoster.length === 0 ? (
                    <span className="text-slate-500"> — try another name.</span>
                  ) : null}
                </p>
              )}

              <ul className="mt-4 space-y-3">
                {filteredRoster.map((youth) => {
                  const status = rollForSelected[youth.id] ?? "absent";
                  return (
                    <li
                      key={youth.id}
                      id={`roll-row-${youth.id}`}
                      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between scroll-mt-24"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-gradient-to-br from-brand-maroon/10 to-brand-blue/10 text-xs font-bold text-brand-maroon"
                          aria-hidden
                        >
                          {initials(youth.name)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{youth.name}</p>
                          <p className="text-xs text-slate-500">
                            Current:{" "}
                            <span className="font-medium capitalize text-slate-700">
                              {status}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 sm:justify-end">
                        {statusOptions.map(({ value, label }) => {
                          const active = status === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() => setStatus(youth.id, value)}
                              className={`min-h-[40px] rounded-lg px-3 text-sm font-medium transition sm:min-h-[36px] ${
                                active
                                  ? value === "present" || value === "late"
                                    ? "bg-emerald-600 text-white shadow-sm"
                                    : value === "excused"
                                      ? "bg-brand-blue text-white shadow-sm"
                                      : "bg-slate-800 text-white shadow-sm"
                                  : "border border-slate-300 bg-white text-slate-600 hover:border-brand-blue hover:text-brand-blue"
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-6 text-center text-xs text-slate-500">
                Demo roster — will sync with Youth directory + database next.
              </p>
            </>
          )}
        </section>
      )}

      {mainTab === "overview" && events.length > 0 && (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Events tracked</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{events.length}</p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Avg attendance</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-700">{avgAttendanceRate}%</p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Strongest event</p>
              <p className="mt-2 text-sm font-semibold leading-snug text-slate-900">
                {bestEvent ? (
                  <>
                    {bestEvent.event.name}{" "}
                    <span className="text-brand-blue">({bestEvent.rate}%)</span>
                  </>
                ) : (
                  "—"
                )}
              </p>
            </article>
          </section>

          <section className="glass-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">By event</h2>
            <p className="mt-1 text-sm text-slate-500">
              Here = present + late. Use this to spot trends before follow-up.
            </p>
            <div className="mt-5 space-y-4">
              {sortedEvents.map((ev) => {
                const s = statsForEvent(ev.id);
                return (
                  <article
                    key={ev.id}
                    className="rounded-xl2 border border-slate-200 bg-white p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900">{ev.name}</p>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${activityAccent[ev.activity]}`}
                          >
                            {ev.activity}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">{ev.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-brand-blue">{s.rate}%</p>
                        <p className="text-xs text-slate-500">Here {s.here}/{s.total}</p>
                      </div>
                    </div>
                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-brand-blue transition-all"
                        style={{ width: `${s.rate}%` }}
                      />
                    </div>
                    <p className="mt-3 text-xs text-slate-500">
                      Present {s.present} · Late {s.late} · Excused {s.excused} · Absent{" "}
                      {s.absent}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
    </AppShell>
  );
}
