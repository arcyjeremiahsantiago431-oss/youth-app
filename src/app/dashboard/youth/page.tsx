"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/dashboard/app-shell";

type YouthStatus = "Active" | "Follow-up" | "New" | "Inactive";

type YouthRecord = {
  id: string;
  name: string;
  group: string;
  grade: string;
  status: YouthStatus;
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

export default function YouthPage() {
  const [youth, setYouth] = useState<YouthRecord[]>([
    {
      id: "y-1",
      name: "Andrea Santos",
      group: "Senior Girls",
      grade: "Grade 12",
      status: "Active",
      guardian: "Maria Santos",
      phone: "+63 917 000 0001",
      socialMedia: "IG @andrea.cyam · FB Andrea Santos",
      notes: "Serve team — worship.",
      joinedOn: "2024-06-02",
    },
    {
      id: "y-2",
      name: "Joshua Reyes",
      group: "Senior Boys",
      grade: "Grade 11",
      status: "Follow-up",
      guardian: "Paul Reyes",
      phone: "+63 918 000 0002",
      socialMedia: "Messenger: Joshua R.",
      notes: "Missed 2 Sundays — schedule visit.",
      joinedOn: "2025-01-15",
    },
    {
      id: "y-3",
      name: "Mika Cruz",
      group: "Junior Mixed",
      grade: "Grade 9",
      status: "Active",
      guardian: "Lea Cruz",
      phone: "",
      socialMedia: "IG @mika.cruz",
      notes: "",
      joinedOn: "2025-03-01",
    },
    {
      id: "y-4",
      name: "Nathan Dela Cruz",
      group: "Senior Boys",
      grade: "Grade 12",
      status: "New",
      guardian: "Carlos Dela Cruz",
      phone: "+63 919 000 0004",
      socialMedia: "",
      notes: "First month in CYAM.",
      joinedOn: "2026-04-20",
    },
  ]);

  const [query, setQuery] = useState("");
  const [filterGroup, setFilterGroup] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    name: "",
    group: "Senior Girls",
    grade: "",
    status: "Active" as YouthStatus,
    guardian: "",
    phone: "",
    socialMedia: "",
    notes: "",
    joinedOn: todayDateString(),
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return youth.filter((row) => {
      const matchQ =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.guardian.toLowerCase().includes(q) ||
        row.group.toLowerCase().includes(q) ||
        row.phone.toLowerCase().includes(q) ||
        row.socialMedia.toLowerCase().includes(q);
      const matchG = filterGroup === "all" || row.group === filterGroup;
      const matchS = filterStatus === "all" || row.status === filterStatus;
      return matchQ && matchG && matchS;
    });
  }, [youth, query, filterGroup, filterStatus]);

  const stats = useMemo(() => {
    const total = youth.length;
    const active = youth.filter((y) => y.status === "Active").length;
    const followUp = youth.filter((y) => y.status === "Follow-up").length;
    const needsAttention = youth.filter(
      (y) => y.status === "Follow-up" || y.status === "New",
    ).length;
    return { total, active, followUp, needsAttention };
  }, [youth]);

  const resetDraft = () => {
    setDraft({
      name: "",
      group: "Senior Girls",
      grade: "",
      status: "Active",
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
    setFormOpen(true);
  };

  const openEdit = (row: YouthRecord) => {
    setEditingId(row.id);
    setDraft({
      name: row.name,
      group: row.group,
      grade: row.grade,
      status: row.status,
      guardian: row.guardian,
      phone: row.phone,
      socialMedia: row.socialMedia,
      notes: row.notes,
      joinedOn: row.joinedOn,
    });
    setFormOpen(true);
  };

  const saveYouth = () => {
    const name = draft.name.trim();
    if (!name) return;
    if (editingId) {
      setYouth((list) =>
        list.map((row) =>
          row.id === editingId
            ? {
                ...row,
                name,
                group: draft.group,
                grade: draft.grade.trim(),
                status: draft.status,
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
      setYouth((list) => [
        {
          id: `y-${Date.now()}`,
          name,
          group: draft.group,
          grade: draft.grade.trim(),
          status: draft.status,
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

  return (
    <AppShell
      title="Youth Directory"
      subtitle="Christ Young Ambassador Ministry — profiles, groups, and care status in one place."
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
              </span>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
                placeholder="e.g. Juan Santos"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Grade / level
              </span>
              <input
                type="text"
                value={draft.grade}
                onChange={(e) => setDraft((d) => ({ ...d, grade: e.target.value }))}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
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
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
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
                  }))
                }
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Guardian / parent
              </span>
              <input
                type="text"
                value={draft.guardian}
                onChange={(e) => setDraft((d) => ({ ...d, guardian: e.target.value }))}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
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
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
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
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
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
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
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
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30"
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
            <h2 className="text-lg font-semibold text-slate-900">Directory</h2>
            <p className="text-sm text-slate-500">
              Showing {filtered.length} of {youth.length}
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
            {filtered.map((row) => (
              <li
                key={row.id}
                className="flex flex-col gap-4 px-5 py-4 transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between sm:px-6"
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
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusStyles[row.status].chip}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusStyles[row.status].dot}`}
                        />
                        {row.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {row.grade ? `${row.grade} · ` : ""}
                      {row.group}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Guardian: {row.guardian || "—"} · Joined {row.joinedOn}
                    </p>
                    <div className="mt-2 flex flex-col gap-1 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1">
                      {row.phone ? (
                        <a
                          href={`tel:${row.phone.replace(/\s/g, "")}`}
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
                <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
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
        Demo data stays in this browser until Firebase is connected.
      </p>
    </AppShell>
  );
}
