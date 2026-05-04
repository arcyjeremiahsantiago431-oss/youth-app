"use client";

import Link from "next/link";
import { useState } from "react";
import AppShell from "@/components/dashboard/app-shell";
import {
  type EventActivity,
  useMinistryEvents,
} from "@/context/ministry-events-context";
import { formatLongDate, formatLongDateTime } from "@/lib/format-date";
import { fieldControlClass } from "@/lib/form-field-styles";
import { RequiredStar } from "@/components/form/required-star";

const activityOptions: EventActivity[] = [
  "Fellowship",
  "Huddle",
  "Party",
  "General",
];

const activityAccent: Record<EventActivity, string> = {
  Fellowship: "border-brand-blue/35 bg-brand-blue/5 text-brand-blue",
  Huddle: "border-brand-maroon/35 bg-brand-maroon/5 text-brand-maroon",
  Party: "border-brand-yellow/60 bg-brand-yellow/15 text-slate-900",
  General: "border-slate-300 bg-slate-50 text-slate-700",
};

const todayDateString = () => new Date().toISOString().split("T")[0];

export default function EventsPage() {
  const { sortedEvents, addEvent, updateEvent, deleteEvent } = useMinistryEvents();
  const [leaderName, setLeaderName] = useState("");

  const [nameInput, setNameInput] = useState("");
  const [dateInput, setDateInput] = useState(todayDateString());
  const [activityInput, setActivityInput] = useState<EventActivity>("General");
  const [notesInput, setNotesInput] = useState("");

  const [newEventNameInvalid, setNewEventNameInvalid] = useState(false);
  const [editEventNameInvalid, setEditEventNameInvalid] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    date: string;
    activity: EventActivity;
    notes: string;
  } | null>(null);

  const editorStamp = () => leaderName.trim() || "Unnamed leader";

  const resetForm = () => {
    setNameInput("");
    setDateInput(todayDateString());
    setActivityInput("General");
    setNotesInput("");
  };

  const submitNew = () => {
    const name = nameInput.trim();
    if (!name) {
      setNewEventNameInvalid(true);
      return;
    }
    setNewEventNameInvalid(false);
    addEvent({
      name,
      date: dateInput || todayDateString(),
      activity: activityInput,
      notes: notesInput.trim(),
      createdBy: editorStamp(),
    });
    resetForm();
  };

  const startEdit = (id: string) => {
    const ev = sortedEvents.find((e) => e.id === id);
    if (!ev) return;
    setEditEventNameInvalid(false);
    setEditingId(id);
    setEditDraft({
      name: ev.name,
      date: ev.date,
      activity: ev.activity,
      notes: ev.notes,
    });
  };

  const saveEdit = () => {
    if (!editingId || !editDraft) return;
    const name = editDraft.name.trim();
    if (!name) {
      setEditEventNameInvalid(true);
      return;
    }
    setEditEventNameInvalid(false);
    updateEvent(
      editingId,
      {
        name,
        date: editDraft.date || todayDateString(),
        activity: editDraft.activity,
        notes: editDraft.notes.trim(),
      },
      editorStamp(),
    );
    setEditingId(null);
    setEditDraft(null);
  };

  const remove = (id: string, label: string) => {
    if (
      !window.confirm(
        `Delete “${label}”? Attendance rolls for this date will be removed. Finance and leader tasks may still reference this ID until you edit them.`,
      )
    ) {
      return;
    }
    deleteEvent(id);
    if (editingId === id) {
      setEditingId(null);
      setEditDraft(null);
    }
  };

  const btnPrimary =
    "inline-flex h-11 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue";
  const btnGhost =
    "inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue";

  return (
    <AppShell
      title="Events"
      subtitle="Create and edit ministry gatherings. These events power Attendance, optional links in Finance, and For Leaders assignments."
    >
      <section className="glass-card p-5 sm:p-6">
        <label className="block max-w-md space-y-1">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Your name (for created / edited by)
          </span>
          <input
            type="text"
            value={leaderName}
            onChange={(e) => setLeaderName(e.target.value)}
            placeholder="e.g. Pastor Ana"
            className={fieldControlClass(false)}
          />
        </label>
        <p className="mt-2 text-xs text-slate-500">
          Replaced by signed-in leader when auth is connected.
        </p>
      </section>

      <section className="glass-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">New event</h2>
        <p className="mt-1 text-sm text-slate-500">
          Same activities as Attendance.{" "}
          <Link
            href="/dashboard/attendance"
            className="font-medium text-brand-blue underline-offset-2 hover:underline"
          >
            Take roll
          </Link>{" "}
          after saving events here.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 sm:col-span-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Event name
              <RequiredStar />
            </span>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (newEventNameInvalid && e.target.value.trim()) setNewEventNameInvalid(false);
              }}
              aria-invalid={newEventNameInvalid}
              aria-describedby={newEventNameInvalid ? "new-event-name-error" : undefined}
              className={fieldControlClass(newEventNameInvalid)}
              placeholder="e.g. Sunday Youth Service"
            />
            {newEventNameInvalid ? (
              <span id="new-event-name-error" className="text-xs text-rose-600">
                Add a name before saving.
              </span>
            ) : null}
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Date
            </span>
            <input
              type="date"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className={fieldControlClass(false)}
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Activity
            </span>
            <select
              value={activityInput}
              onChange={(e) => setActivityInput(e.target.value as EventActivity)}
              className={fieldControlClass(false)}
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
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              className={fieldControlClass(false)}
              placeholder="Venue, speaker, reminders…"
            />
          </label>
        </div>
        <div className="mt-4">
          <button type="button" onClick={submitNew} className={btnPrimary}>
            Save event
          </button>
        </div>
      </section>

      <section className="glass-card overflow-hidden p-0">
        <div className="border-b border-slate-200 bg-white/60 px-5 py-4 sm:px-6">
          <h2 className="text-lg font-semibold text-slate-900">All events</h2>
          <p className="mt-1 text-sm text-slate-500">
            Newest first. Edits update Attendance and event labels elsewhere.
          </p>
        </div>
        <div className="p-5 sm:p-6">
          {sortedEvents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-800">No events yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Add a gathering above. It will appear in Attendance automatically.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {sortedEvents.map((ev) => {
                const editing = editingId === ev.id && editDraft;
                return (
                  <li
                    key={ev.id}
                    className="rounded-xl2 border border-slate-200 bg-white p-4 sm:p-5"
                  >
                    {editing ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="space-y-1 sm:col-span-2">
                          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Name
                            <RequiredStar />
                          </span>
                          <input
                            type="text"
                            value={editDraft.name}
                            onChange={(e) =>
                              setEditDraft((d) =>
                                d ? { ...d, name: e.target.value } : d,
                              )
                            }
                            aria-invalid={editEventNameInvalid}
                            aria-describedby={
                              editEventNameInvalid ? "edit-event-name-error" : undefined
                            }
                            className={fieldControlClass(editEventNameInvalid)}
                          />
                          {editEventNameInvalid ? (
                            <span id="edit-event-name-error" className="text-xs text-rose-600">
                              Add a name before saving.
                            </span>
                          ) : null}
                        </label>
                        <label className="space-y-1">
                          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Date
                          </span>
                          <input
                            type="date"
                            value={editDraft.date}
                            onChange={(e) =>
                              setEditDraft((d) =>
                                d ? { ...d, date: e.target.value } : d,
                              )
                            }
                            className={fieldControlClass(false)}
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Activity
                          </span>
                          <select
                            value={editDraft.activity}
                            onChange={(e) =>
                              setEditDraft((d) =>
                                d
                                  ? { ...d, activity: e.target.value as EventActivity }
                                  : d,
                              )
                            }
                            className={fieldControlClass(false)}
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
                            Notes
                          </span>
                          <input
                            type="text"
                            value={editDraft.notes}
                            onChange={(e) =>
                              setEditDraft((d) =>
                                d ? { ...d, notes: e.target.value } : d,
                              )
                            }
                            className={fieldControlClass(false)}
                          />
                        </label>
                        <div className="flex flex-wrap gap-2 sm:col-span-2">
                          <button type="button" onClick={saveEdit} className={btnPrimary}>
                            Save changes
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditDraft(null);
                              setEditEventNameInvalid(false);
                            }}
                            className={btnGhost}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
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
                            <p className="mt-1 text-sm text-slate-600">
                              {formatLongDate(ev.date)}
                            </p>
                            {ev.notes ? (
                              <p className="mt-2 text-sm text-slate-500">{ev.notes}</p>
                            ) : null}
                            <p className="mt-3 text-xs text-slate-500">
                              Created {formatLongDateTime(ev.createdAt)} · {ev.createdBy}
                              <br />
                              Last edited {formatLongDateTime(ev.lastEditedAt)} ·{" "}
                              {ev.lastEditedBy}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(ev.id)}
                              className={btnGhost}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => remove(ev.id, ev.name)}
                              className="inline-flex h-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 text-sm font-medium text-rose-800 transition hover:bg-rose-100"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </AppShell>
  );
}
