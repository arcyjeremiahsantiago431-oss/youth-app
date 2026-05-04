"use client";

import { useMemo, useState } from "react";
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

const statusOptions: { value: AttendanceStatus; label: string }[] = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "excused", label: "Excused" },
];

const MOCK_ROSTER: YouthRoster[] = [
  { id: "y1", name: "Sample Youth A" },
  { id: "y2", name: "Sample Youth B" },
  { id: "y3", name: "Sample Youth C" },
  { id: "y4", name: "Sample Youth D" },
  { id: "y5", name: "Sample Youth E" },
];

const todayDateString = () => new Date().toISOString().split("T")[0];

const defaultRoll = (): Record<string, AttendanceStatus> => {
  const roll: Record<string, AttendanceStatus> = {};
  MOCK_ROSTER.forEach((y) => {
    roll[y.id] = "absent";
  });
  return roll;
};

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

  const statsForEvent = (eventId: string) => {
    const roll = rolls[eventId] ?? defaultRoll();
    const total = MOCK_ROSTER.length;
    const present = MOCK_ROSTER.filter((y) => roll[y.id] === "present").length;
    const late = MOCK_ROSTER.filter((y) => roll[y.id] === "late").length;
    const excused = MOCK_ROSTER.filter((y) => roll[y.id] === "excused").length;
    const absent = MOCK_ROSTER.filter((y) => roll[y.id] === "absent").length;
    const here = present + late;
    const rate = total > 0 ? Math.round((here / total) * 100) : 0;
    return { total, present, late, excused, absent, here, rate };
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
    if (selectedEventId === id) setSelectedEventId("");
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

  const tabClass = (active: boolean) =>
    `h-10 rounded-lg px-4 text-sm font-medium transition ${
      active
        ? "bg-brand-blue text-white"
        : "border border-slate-300 bg-white text-slate-700 hover:border-brand-blue hover:text-brand-blue"
    }`;

  return (
    <AppShell
      title="Attendance"
      subtitle="Plan events, take roll, and see who was present for CYAM gatherings."
    >
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMainTab("events")}
          className={tabClass(mainTab === "events")}
        >
          Events
        </button>
        <button
          type="button"
          onClick={() => setMainTab("roll")}
          className={tabClass(mainTab === "roll")}
          disabled={events.length === 0}
        >
          Take roll
        </button>
        <button
          type="button"
          onClick={() => setMainTab("overview")}
          className={tabClass(mainTab === "overview")}
          disabled={events.length === 0}
        >
          Overview
        </button>
      </div>

      {mainTab === "events" && (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Events saved</p>
              <p className="mt-2 text-2xl font-semibold text-brand-blue">
                {events.length}
              </p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Roster size (demo)</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {MOCK_ROSTER.length}
              </p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Next step</p>
              <p className="mt-2 text-sm font-medium text-slate-700">
                Add an event, then open Take roll to mark attendance.
              </p>
            </article>
          </section>

          <section className="glass-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">New event</h2>
            <p className="mt-1 text-sm text-slate-500">
              Connects to the same activity labels as Finance (plus General). Roster
              is placeholder until Youth + Firebase are linked.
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
                    <option key={a}>{a}</option>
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
              <button
                type="button"
                onClick={addEvent}
                className="h-11 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue"
              >
                Save event
              </button>
            </div>
          </section>

          <section className="glass-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Your events</h2>
            {sortedEvents.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No events yet. Add one above.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {sortedEvents.map((ev) => {
                  const s = statsForEvent(ev.id);
                  return (
                    <li
                      key={ev.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{ev.name}</p>
                        <p className="text-sm text-slate-500">
                          {ev.date} · {ev.activity}
                          {ev.notes ? ` · ${ev.notes}` : ""}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Here: {s.here}/{s.total} ({s.rate}%)
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEventId(ev.id);
                            setMainTab("roll");
                          }}
                          className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue"
                        >
                          Take roll
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEvent(ev.id)}
                          className="h-9 rounded-lg border border-rose-200 bg-rose-50 px-3 text-sm font-medium text-rose-800 transition hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      {mainTab === "roll" && events.length > 0 && (
        <section className="glass-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Take roll</h2>
          <p className="mt-1 text-sm text-slate-500">
            Pick an event, then set each youth to Present, Absent, Late, or Excused.
          </p>

          <label className="mt-4 block max-w-xl space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Event
            </span>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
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

          {selectedEvent && rollForSelected && (
            <>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-brand-background/80 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {selectedEvent.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {selectedEvent.activity} · {selectedEvent.date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={markAllPresent}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:border-brand-maroon hover:text-brand-maroon"
                >
                  Mark all present
                </button>
              </div>

              <ul className="mt-4 space-y-3">
                {MOCK_ROSTER.map((youth) => {
                  const status = rollForSelected[youth.id] ?? "absent";
                  return (
                    <li
                      key={youth.id}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <p className="font-medium text-slate-900">{youth.name}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {statusOptions.map(({ value, label }) => {
                          const active = status === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() => setStatus(youth.id, value)}
                              className={`h-9 rounded-lg px-3 text-sm font-medium transition ${
                                active
                                  ? value === "present" || value === "late"
                                    ? "bg-emerald-600 text-white"
                                    : value === "excused"
                                      ? "bg-brand-blue text-white"
                                      : "bg-slate-800 text-white"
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

              <p className="mt-4 text-xs text-slate-500">
                Demo roster only. Later this list will load from your Youth directory +
                database.
              </p>
            </>
          )}
        </section>
      )}

      {mainTab === "overview" && events.length > 0 && (
        <section className="glass-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Attendance overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Quick read on each event (&quot;here&quot; = present + late).
          </p>
          <div className="mt-4 space-y-3">
            {sortedEvents.map((ev) => {
              const s = statsForEvent(ev.id);
              return (
                <article
                  key={ev.id}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-slate-900">{ev.name}</p>
                      <p className="text-sm text-slate-500">
                        {ev.date} · {ev.activity}
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-brand-blue">{s.rate}%</p>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${s.rate}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Present {s.present} · Late {s.late} · Excused {s.excused} · Absent{" "}
                    {s.absent} · Here {s.here}/{s.total}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </AppShell>
  );
}
