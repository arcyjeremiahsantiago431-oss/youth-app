"use client";

import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/dashboard/app-shell";
import {
  type AttendanceStatus,
  type EventActivity,
  useMinistryEvents,
} from "@/context/ministry-events-context";
import { formatLongDate } from "@/lib/format-date";
import { fieldControlClass, fieldTextareaClass } from "@/lib/form-field-styles";
import { RequiredStar } from "@/components/form/required-star";
import {
  buildYouthAttendanceHistory,
  summarizeYouthAttendance,
} from "@/lib/youth-attendance-history";
import {
  computeAttendanceDrivenStatus,
  getYouthStatusFromAttendance,
} from "@/lib/youth-attendance-status";

type YouthStatus = "Active" | "Follow-up" | "New" | "Inactive";

type YouthRecord = {
  id: string;
  name: string;
  group: string;
  grade: string;
  status: YouthStatus;
  /** When true, Active/Follow-up follow attendance rolls (not New/Inactive). */
  attendanceStatusAuto: boolean;
  guardian: string;
  phone: string;
  socialMedia: string;
  notes: string;
  joinedOn: string;
};

const groups = [
  "Senior Girls",
  "Senior Boys",
  "Junior Mixed",
  "Young Adults",
  "Unassigned",
] as const;

const statuses: YouthStatus[] = ["Active", "Follow-up", "New", "Inactive"];

const statusStyles: Record<
  YouthStatus,
  { chip: string; dot: string }
> = {
  Active: {
    chip: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  "Follow-up": {
    chip: "bg-amber-50 text-amber-900 ring-amber-200",
    dot: "bg-amber-500",
  },
  New: {
    chip: "bg-brand-blue/10 text-brand-blue ring-brand-blue/25",
    dot: "bg-brand-blue",
  },
  Inactive: {
    chip: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  },
};

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const todayDateString = () => new Date().toISOString().split("T")[0];

const eventActivityAccent: Record<EventActivity, string> = {
  Fellowship: "border-brand-blue/35 bg-brand-blue/5 text-brand-blue",
  Huddle: "border-brand-maroon/35 bg-brand-maroon/5 text-brand-maroon",
  Party: "border-brand-yellow/60 bg-brand-yellow/15 text-slate-900",
  General: "border-slate-300 bg-slate-50 text-slate-700",
};

const rollStatusLabel: Record<AttendanceStatus, string> = {
  present: "Present",
  late: "Late",
  absent: "Absent",
  excused: "Excused",
};

const rollStatusChip: Record<AttendanceStatus, string> = {
  present: "bg-emerald-100 text-emerald-900 ring-emerald-200",
  late: "bg-amber-100 text-amber-950 ring-amber-200",
  absent: "bg-slate-100 text-slate-800 ring-slate-200",
  excused: "bg-brand-blue/15 text-brand-blue ring-brand-blue/25",
};

export default function YouthPage() {
  const { sortedEvents, rolls } = useMinistryEvents();
  const [profileYouthId, setProfileYouthId] = useState<string | null>(null);

  const [youth, setYouth] = useState<YouthRecord[]>([
    {
      id: "y1",
      name: "Andrea Santos",
      group: "Senior Girls",
      grade: "Grade 12",
      status: "Active",
      attendanceStatusAuto: true,
      guardian: "Maria Santos",
      phone: "+63 917 000 0001",
      socialMedia: "IG @andrea.cyam · FB Andrea Santos",
      notes: "Serve team — worship.",
      joinedOn: "2024-06-02",
    },
    {
      id: "y2",
      name: "Joshua Reyes",
      group: "Senior Boys",
      grade: "Grade 11",
      status: "Follow-up",
      attendanceStatusAuto: true,
      guardian: "Paul Reyes",
      phone: "+63 918 000 0002",
      socialMedia: "Messenger: Joshua R.",
      notes: "Missed 2 Sundays — schedule visit.",
      joinedOn: "2025-01-15",
    },
    {
      id: "y3",
      name: "Mika Cruz",
      group: "Junior Mixed",
      grade: "Grade 9",
      status: "Active",
      attendanceStatusAuto: true,
      guardian: "Lea Cruz",
      phone: "",
      socialMedia: "IG @mika.cruz",
      notes: "",
      joinedOn: "2025-03-01",
    },
    {
      id: "y4",
      name: "Nathan Dela Cruz",
      group: "Senior Boys",
      grade: "Grade 12",
      status: "New",
      attendanceStatusAuto: true,
      guardian: "Carlos Dela Cruz",
      phone: "+63 919 000 0004",
      socialMedia: "",
      notes: "First month in CYAM.",
      joinedOn: "2026-04-20",
    },
    {
      id: "y5",
      name: "Sample Youth E",
      group: "Unassigned",
      grade: "Grade 10",
      status: "Active",
      attendanceStatusAuto: true,
      guardian: "",
      phone: "",
      socialMedia: "",
      notes: "",
      joinedOn: "2026-01-10",
    },
  ]);

  const [query, setQuery] = useState("");
  const [filterGroup, setFilterGroup] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [youthNameInvalid, setYouthNameInvalid] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    group: "Senior Girls",
    grade: "",
    status: "Active" as YouthStatus,
    attendanceStatusAuto: true,
    guardian: "",
    phone: "",
    socialMedia: "",
    notes: "",
    joinedOn: todayDateString(),
  });

  const youthWithDisplay = useMemo(
    () =>
      youth.map((row) => ({
        row,
        displayStatus: getYouthStatusFromAttendance(
          row.id,
          row.attendanceStatusAuto,
          row.status,
          sortedEvents,
          rolls,
        ),
      })),
    [youth, sortedEvents, rolls],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return youthWithDisplay.filter(({ row, displayStatus }) => {
      const matchQ =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.guardian.toLowerCase().includes(q) ||
        row.group.toLowerCase().includes(q) ||
        row.phone.toLowerCase().includes(q) ||
        row.socialMedia.toLowerCase().includes(q);
      const matchG = filterGroup === "all" || row.group === filterGroup;
      const matchS = filterStatus === "all" || displayStatus === filterStatus;
      return matchQ && matchG && matchS;
    });
  }, [youthWithDisplay, query, filterGroup, filterStatus]);

  const stats = useMemo(() => {
    const total = youthWithDisplay.length;
    const active = youthWithDisplay.filter((y) => y.displayStatus === "Active").length;
    const followUp = youthWithDisplay.filter((y) => y.displayStatus === "Follow-up").length;
    const needsAttention = youthWithDisplay.filter(
      (y) => y.displayStatus === "Follow-up" || y.displayStatus === "New",
    ).length;
    return { total, active, followUp, needsAttention };
  }, [youthWithDisplay]);

  const resetDraft = () => {
    setDraft({
      name: "",
      group: "Senior Girls",
      grade: "",
      status: "Active",
      attendanceStatusAuto: true,
      guardian: "",
      phone: "",
      socialMedia: "",
      notes: "",
      joinedOn: todayDateString(),
    });
    setEditingId(null);
  };

  const openAdd = () => {
    resetDraft();
    setYouthNameInvalid(false);
    setFormOpen(true);
  };

  const openEdit = (row: YouthRecord) => {
    setYouthNameInvalid(false);
    setEditingId(row.id);
    const display = getYouthStatusFromAttendance(
      row.id,
      row.attendanceStatusAuto,
      row.status,
      sortedEvents,
      rolls,
    );
    setDraft({
      name: row.name,
      group: row.group,
      grade: row.grade,
      status: display,
      attendanceStatusAuto: row.attendanceStatusAuto,
      guardian: row.guardian,
      phone: row.phone,
      socialMedia: row.socialMedia,
      notes: row.notes,
      joinedOn: row.joinedOn,
    });
    setFormOpen(true);
  };

  const resolveStatusForSave = (youthId: string) => {
    if (
      !draft.attendanceStatusAuto ||
      draft.status === "New" ||
      draft.status === "Inactive"
    ) {
      return draft.status;
    }
    return computeAttendanceDrivenStatus(youthId, sortedEvents, rolls) ?? draft.status;
  };

  const saveYouth = () => {
    const name = draft.name.trim();
    if (!name) {
      setYouthNameInvalid(true);
      return;
    }
    setYouthNameInvalid(false);
    if (editingId) {
      const status = resolveStatusForSave(editingId);
      setYouth((list) =>
        list.map((row) =>
          row.id === editingId
            ? {
                ...row,
                name,
                group: draft.group,
                grade: draft.grade.trim(),
                status,
                attendanceStatusAuto: draft.attendanceStatusAuto,
                guardian: draft.guardian.trim(),
                phone: draft.phone.trim(),
                socialMedia: draft.socialMedia.trim(),
                notes: draft.notes.trim(),
                joinedOn: draft.joinedOn || todayDateString(),
              }
            : row,
        ),
      );
    } else {
      const id = `y-${Date.now()}`;
      const status = resolveStatusForSave(id);
      setYouth((list) => [
        {
          id,
          name,
          group: draft.group,
          grade: draft.grade.trim(),
          status,
          attendanceStatusAuto: draft.attendanceStatusAuto,
          guardian: draft.guardian.trim(),
          phone: draft.phone.trim(),
          socialMedia: draft.socialMedia.trim(),
          notes: draft.notes.trim(),
          joinedOn: draft.joinedOn || todayDateString(),
        },
        ...list,
      ]);
    }
    setFormOpen(false);
    resetDraft();
  };

  const deleteYouth = (id: string) => {
    if (!window.confirm("Remove this youth from the directory?")) return;
    setYouth((list) => list.filter((row) => row.id !== id));
    if (editingId === id) {
      setFormOpen(false);
      resetDraft();
    }
  };

  const btnPrimary =
    "inline-flex h-10 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue";
  const btnGhost =
    "inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue";

  const profileYouth = useMemo(
    () => (profileYouthId ? youth.find((y) => y.id === profileYouthId) ?? null : null),
    [profileYouthId, youth],
  );

  const profileHistory = useMemo(() => {
    if (!profileYouth) return [];
    return buildYouthAttendanceHistory(profileYouth.id, sortedEvents, rolls);
  }, [profileYouth, sortedEvents, rolls]);

  const profileSummary = useMemo(
    () => summarizeYouthAttendance(profileHistory),
    [profileHistory],
  );

  const profileDisplayStatus = useMemo(() => {
    if (!profileYouth) return null;
    return getYouthStatusFromAttendance(
      profileYouth.id,
      profileYouth.attendanceStatusAuto,
      profileYouth.status,
      sortedEvents,
      rolls,
    );
  }, [profileYouth, sortedEvents, rolls]);

  useEffect(() => {
    if (!profileYouthId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileYouthId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [profileYouthId]);

  return (
    <AppShell
      title="Youth Directory"
      subtitle="Profiles and groups — Active / Follow-up can follow Attendance (two absences in a row or frequent absences → Follow-up; consistent presence → Active). New and Inactive stay manual."
    >
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="glass-card p-4 sm:p-5">
          <p className="text-sm text-slate-500">Total youth</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.total}</p>
        </article>
        <article className="glass-card p-4 sm:p-5">
          <p className="text-sm text-slate-500">Active</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-700">{stats.active}</p>
        </article>
        <article className="glass-card p-4 sm:p-5">
          <p className="text-sm text-slate-500">Follow-up</p>
          <p className="mt-2 text-2xl font-semibold text-amber-700">{stats.followUp}</p>
        </article>
        <article className="glass-card p-4 sm:p-5">
          <p className="text-sm text-slate-500">Needs attention</p>
          <p className="mt-2 text-2xl font-semibold text-brand-maroon">
            {stats.needsAttention}
          </p>
          <p className="mt-1 text-xs text-slate-500">New + follow-up</p>
        </article>
      </section>

      <section className="glass-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-3">
            <label className="block max-w-md space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Name, phone, social, guardian, or group…"
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none ring-brand-blue transition focus:border-brand-blue focus:ring-2"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Group
                </span>
                <select
                  value={filterGroup}
                  onChange={(e) => setFilterGroup(e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
                >
                  <option value="all">All groups</option>
                  {groups.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Status
                </span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
                >
                  <option value="all">All statuses</option>
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          <button type="button" onClick={openAdd} className={btnPrimary}>
            Add youth
          </button>
        </div>
      </section>

      {formOpen && (
        <section className="glass-card p-5 sm:p-6 ring-2 ring-brand-yellow/40">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingId ? "Edit youth" : "New youth"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setYouthNameInvalid(false);
                resetDraft();
              }}
              className="text-sm font-medium text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Full name
                <RequiredStar />
              </span>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, name: e.target.value }));
                  if (youthNameInvalid && e.target.value.trim()) setYouthNameInvalid(false);
                }}
                aria-invalid={youthNameInvalid}
                aria-describedby={youthNameInvalid ? "youth-name-error" : undefined}
                className={fieldControlClass(youthNameInvalid)}
                placeholder="e.g. Juan Santos"
              />
              {youthNameInvalid ? (
                <span id="youth-name-error" className="text-xs text-rose-600">
                  Enter a name before saving.
                </span>
              ) : null}
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Grade / level
              </span>
              <input
                type="text"
                value={draft.grade}
                onChange={(e) => setDraft((d) => ({ ...d, grade: e.target.value }))}
                className={fieldControlClass(false)}
                placeholder="e.g. Grade 10"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Small group
              </span>
              <select
                value={draft.group}
                onChange={(e) => setDraft((d) => ({ ...d, group: e.target.value }))}
                className={fieldControlClass(false)}
              >
                {groups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Status
              </span>
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    status: e.target.value as YouthStatus,
                    attendanceStatusAuto: false,
                  }))
                }
                className={fieldControlClass(false)}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs text-slate-500">
                Changing status here turns off attendance sync (see below). New and Inactive
                are never overwritten by rolls.
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3 sm:col-span-2">
              <input
                type="checkbox"
                checked={draft.attendanceStatusAuto}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, attendanceStatusAuto: e.target.checked }))
                }
                className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
              />
              <span className="text-sm text-slate-700">
                <span className="font-medium text-slate-900">
                  Sync Active / Follow-up from attendance
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  Uses the same youth IDs as the Attendance roster (y1, y2, …). Two consecutive
                  absences, or frequent absences in the last five events → Follow-up. Recent
                  consistent presence (present or late) → Active.
                </span>
              </span>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Guardian / parent
              </span>
              <input
                type="text"
                value={draft.guardian}
                onChange={(e) => setDraft((d) => ({ ...d, guardian: e.target.value }))}
                className={fieldControlClass(false)}
                placeholder="Primary contact name"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Mobile number
              </span>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={draft.phone}
                onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                className={fieldControlClass(false)}
                placeholder="+63 9XX XXX XXXX"
              />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Social media
              </span>
              <input
                type="text"
                value={draft.socialMedia}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, socialMedia: e.target.value }))
                }
                className={fieldControlClass(false)}
                placeholder="e.g. IG @handle, FB name, Messenger link…"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Joined CYAM
              </span>
              <input
                type="date"
                value={draft.joinedOn}
                onChange={(e) => setDraft((d) => ({ ...d, joinedOn: e.target.value }))}
                className={fieldControlClass(false)}
              />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Notes (care / ministry)
              </span>
              <textarea
                value={draft.notes}
                onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
                rows={3}
                className={fieldTextareaClass(false)}
                placeholder="Short pastoral or follow-up notes…"
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={saveYouth} className={btnPrimary}>
              {editingId ? "Save changes" : "Save youth"}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setYouthNameInvalid(false);
                resetDraft();
              }}
              className={btnGhost}
            >
              Cancel
            </button>
          </div>
        </section>
      )}

      <section className="glass-card overflow-hidden p-0">
        <div className="border-b border-slate-200 bg-white/60 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Directory</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Click a row to open attendance profile (events, absences, counts).
              </p>
            </div>
            <p className="text-sm text-slate-500">
              Showing {filtered.length} of {youthWithDisplay.length}
            </p>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center sm:px-6">
            <p className="text-sm font-medium text-slate-700">No youth match your filters.</p>
            <p className="mt-1 text-sm text-slate-500">
              Clear search or add someone new.
            </p>
            <button type="button" onClick={openAdd} className={`${btnPrimary} mt-4`}>
              Add youth
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {filtered.map(({ row, displayStatus }) => (
              <li
                key={row.id}
                role="button"
                tabIndex={0}
                onClick={() => setProfileYouthId(row.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setProfileYouthId(row.id);
                  }
                }}
                className="flex flex-col gap-4 px-5 py-4 transition hover:bg-slate-50/80 focus:bg-slate-50/80 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-blue/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 flex-1 gap-4">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-gradient-to-br from-brand-maroon/10 to-brand-blue/10 text-sm font-bold text-brand-maroon"
                    aria-hidden
                  >
                    {initials(row.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">{row.name}</p>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusStyles[displayStatus].chip}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusStyles[displayStatus].dot}`}
                        />
                        {displayStatus}
                      </span>
                      {row.attendanceStatusAuto &&
                      row.status !== "New" &&
                      row.status !== "Inactive" ? (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                          Attendance
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {row.grade ? `${row.grade} · ` : ""}
                      {row.group}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Guardian: {row.guardian || "—"} · Joined {formatLongDate(row.joinedOn)}
                    </p>
                    <div className="mt-2 flex flex-col gap-1 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1">
                      {row.phone ? (
                        <a
                          href={`tel:${row.phone.replace(/\s/g, "")}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 font-medium text-brand-blue hover:underline"
                        >
                          <span className="text-slate-500 no-underline">Phone:</span>
                          {row.phone}
                        </a>
                      ) : (
                        <span className="text-slate-500">Phone: —</span>
                      )}
                      {row.socialMedia ? (
                        <span className="text-slate-600">
                          <span className="text-slate-500">Social:</span>{" "}
                          {row.socialMedia}
                        </span>
                      ) : (
                        <span className="text-slate-500">Social: —</span>
                      )}
                    </div>
                    {row.notes ? (
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600">{row.notes}</p>
                    ) : null}
                  </div>
                </div>
                <div
                  className="flex shrink-0 flex-wrap gap-2 sm:justify-end"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => openEdit(row)}
                    className={btnGhost}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteYouth(row.id)}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-4 text-sm font-medium text-rose-800 transition hover:bg-rose-100"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-center text-xs text-slate-500">
        Demo data stays in this browser until Firebase is connected. Match youth IDs to the
        Attendance roster (y1–y5) for status sync.
      </p>

      {profileYouth && profileDisplayStatus ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/55 px-4 py-8 sm:py-12"
          role="dialog"
          aria-modal="true"
          aria-labelledby="youth-profile-title"
          onClick={() => setProfileYouthId(null)}
        >
          <div
            className="glass-card mb-8 w-full max-w-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-slate-200 bg-white/80 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-gradient-to-br from-brand-maroon/10 to-brand-blue/10 text-base font-bold text-brand-maroon"
                    aria-hidden
                  >
                    {initials(profileYouth.name)}
                  </div>
                  <div className="min-w-0">
                    <h2
                      id="youth-profile-title"
                      className="text-lg font-semibold text-slate-900 sm:text-xl"
                    >
                      {profileYouth.name}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {profileYouth.grade ? `${profileYouth.grade} · ` : ""}
                      {profileYouth.group}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusStyles[profileDisplayStatus].chip}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusStyles[profileDisplayStatus].dot}`}
                        />
                        {profileDisplayStatus}
                      </span>
                      <span className="text-xs text-slate-500">
                        Joined {formatLongDate(profileYouth.joinedOn)}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileYouthId(null)}
                  className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <section>
                <h3 className="text-sm font-semibold text-slate-900">Attendance summary</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Based on saved rolls from the Events page. &quot;Here&quot; = present + late.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <article className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-xs text-slate-500">Events listed</p>
                    <p className="mt-1 text-xl font-semibold text-slate-900">
                      {profileSummary.totalEventsListed}
                    </p>
                  </article>
                  <article className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-xs text-slate-500">Rolls saved</p>
                    <p className="mt-1 text-xl font-semibold text-brand-blue">
                      {profileSummary.recordedCount}
                    </p>
                  </article>
                  <article className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-xs text-slate-500">Times here</p>
                    <p className="mt-1 text-xl font-semibold text-emerald-700">
                      {profileSummary.here}
                    </p>
                  </article>
                  <article className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-xs text-slate-500">Here rate</p>
                    <p className="mt-1 text-xl font-semibold text-slate-900">
                      {profileSummary.rate !== null ? `${profileSummary.rate}%` : "—"}
                    </p>
                  </article>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                  <span>
                    Present:{" "}
                    <strong className="text-slate-900">{profileSummary.present}</strong>
                  </span>
                  <span>
                    Late: <strong className="text-slate-900">{profileSummary.late}</strong>
                  </span>
                  <span>
                    Absent:{" "}
                    <strong className="text-slate-900">{profileSummary.absent}</strong>
                  </span>
                  <span>
                    Excused:{" "}
                    <strong className="text-slate-900">{profileSummary.excused}</strong>
                  </span>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-slate-900">By event</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Newest first. Absences and excused are shown per gathering.
                </p>
                {profileHistory.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    No ministry events yet. Add events on the Events page, then take roll in
                    Attendance.
                  </p>
                ) : (
                  <ul className="mt-3 max-h-[min(50vh,22rem)] space-y-2 overflow-y-auto pr-1">
                    {profileHistory.map(({ event, status }) => (
                      <li
                        key={event.id}
                        className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-slate-900">{event.name}</p>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${eventActivityAccent[event.activity]}`}
                            >
                              {event.activity}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {formatLongDate(event.date)}
                            {event.notes ? ` · ${event.notes}` : ""}
                          </p>
                        </div>
                        <div className="shrink-0 sm:text-right">
                          {status === null ? (
                            <span className="text-xs font-medium text-slate-400">
                              Roll not saved yet
                            </span>
                          ) : (
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${rollStatusChip[status]}`}
                            >
                              {rollStatusLabel[status]}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {(profileYouth.guardian || profileYouth.phone || profileYouth.socialMedia) && (
                <section className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-sm text-slate-600">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Contact
                  </p>
                  {profileYouth.guardian ? (
                    <p className="mt-1">Guardian: {profileYouth.guardian}</p>
                  ) : null}
                  {profileYouth.phone ? (
                    <p className="mt-1">
                      Phone:{" "}
                      <a
                        href={`tel:${profileYouth.phone.replace(/\s/g, "")}`}
                        className="font-medium text-brand-blue hover:underline"
                      >
                        {profileYouth.phone}
                      </a>
                    </p>
                  ) : null}
                  {profileYouth.socialMedia ? (
                    <p className="mt-1">Social: {profileYouth.socialMedia}</p>
                  ) : null}
                </section>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
