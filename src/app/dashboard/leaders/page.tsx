"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/dashboard/app-shell";
import { useMinistryEvents } from "@/context/ministry-events-context";
import { formatLongDate, formatLongDateTime } from "@/lib/format-date";
import { fieldControlClass, fieldTextareaClass } from "@/lib/form-field-styles";
import { RequiredStar } from "@/components/form/required-star";

type MainTab = "tasks" | "leaders" | "roles";

type TaskStatus = "open" | "in_progress" | "done";

type LeaderEventPresence = "present" | "absent" | "excused";

type LeaderEntry = {
  id: string;
  name: string;
  isActive: boolean;
  /** Per ministry event: leader's own attendance at that gathering. */
  eventAttendance: Record<string, LeaderEventPresence>;
};

type LeaderTask = {
  id: string;
  title: string;
  notes: string;
  categoryKey: string;
  assignedLeaderId: string;
  dueDate: string;
  linkedEventId: string;
  status: TaskStatus;
  createdAt: string;
  createdBy: string;
  lastEditedAt: string;
  lastEditedBy: string;
};

type CustomRole = {
  id: string;
  label: string;
  createdAt: string;
  createdBy: string;
  lastEditedAt: string;
  lastEditedBy: string;
};

const PRESET_ROLES: { key: string; label: string }[] = [
  { key: "transpo", label: "Transpo" },
  { key: "food", label: "Food" },
  { key: "host", label: "Host" },
  { key: "worship", label: "Worship" },
  { key: "media", label: "Media / Tech" },
  { key: "setup", label: "Setup / Teardown" },
  { key: "registration", label: "Registration" },
  { key: "other", label: "Other (preset)" },
];

const statusLabels: Record<TaskStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  done: "Done",
};

const presenceLabels: Record<LeaderEventPresence, string> = {
  present: "Present",
  absent: "Absent",
  excused: "Excused",
};

const customKey = (id: string) => `custom:${id}`;

export default function LeadersPage() {
  const { sortedEvents } = useMinistryEvents();
  const [mainTab, setMainTab] = useState<MainTab>("tasks");
  const [leaderName, setLeaderName] = useState("");

  const [leaders, setLeaders] = useState<LeaderEntry[]>([
    { id: "ldr-1", name: "Pastor Ana Mercado", isActive: true, eventAttendance: {} },
    { id: "ldr-2", name: "Kuya Marco Reyes", isActive: true, eventAttendance: {} },
    { id: "ldr-3", name: "Ate Leah Santos", isActive: true, eventAttendance: {} },
    { id: "ldr-4", name: "Kuya Jon Dela Cruz", isActive: false, eventAttendance: {} },
  ]);

  const [newLeaderName, setNewLeaderName] = useState("");

  const [tasks, setTasks] = useState<LeaderTask[]>([]);
  const [customRoles, setCustomRoles] = useState<CustomRole[]>([]);

  const [taskTitle, setTaskTitle] = useState("");
  const [taskNotes, setTaskNotes] = useState("");
  const [taskCategoryKey, setTaskCategoryKey] = useState<string>("transpo");
  const [taskAssignLeaderId, setTaskAssignLeaderId] = useState("");
  const [taskDue, setTaskDue] = useState("");
  const [taskLinkedEventId, setTaskLinkedEventId] = useState("");
  const [taskStatus, setTaskStatus] = useState<TaskStatus>("open");

  const [newRoleLabel, setNewRoleLabel] = useState("");

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskEditDraft, setTaskEditDraft] = useState<{
    title: string;
    notes: string;
    categoryKey: string;
    assignedLeaderId: string;
    dueDate: string;
    linkedEventId: string;
    status: TaskStatus;
  } | null>(null);

  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [roleEditLabel, setRoleEditLabel] = useState("");

  const [newLeaderNameInvalid, setNewLeaderNameInvalid] = useState(false);
  const [newTaskTitleInvalid, setNewTaskTitleInvalid] = useState(false);
  const [taskEditTitleInvalid, setTaskEditTitleInvalid] = useState(false);
  const [newRoleLabelInvalid, setNewRoleLabelInvalid] = useState(false);
  const [roleEditLabelInvalid, setRoleEditLabelInvalid] = useState(false);

  /** All assignments tab: open modal roster for this ministry event id. */
  const [rosterEventId, setRosterEventId] = useState<string | null>(null);

  const editorStamp = () => leaderName.trim() || "Unnamed leader";

  const resolveEventLabel = (id: string) => {
    if (!id) return "";
    const ev = sortedEvents.find((e) => e.id === id);
    return ev ? `${ev.name} (${formatLongDate(ev.date)})` : "Removed event";
  };

  const resolveLeaderName = (id: string) => {
    if (!id) return "—";
    return leaders.find((l) => l.id === id)?.name ?? "Removed leader";
  };

  const categoryOptions = useMemo(() => {
    const presets = PRESET_ROLES.map((r) => ({ value: r.key, label: r.label }));
    const customs = customRoles.map((r) => ({
      value: customKey(r.id),
      label: r.label,
    }));
    return [...presets, ...customs];
  }, [customRoles]);

  const resolveCategoryLabel = (key: string) => {
    const preset = PRESET_ROLES.find((r) => r.key === key);
    if (preset) return preset.label;
    if (key.startsWith("custom:")) {
      const id = key.slice("custom:".length);
      const c = customRoles.find((r) => r.id === id);
      return c?.label ?? "Custom role";
    }
    return key;
  };

  const roleInUse = (roleId: string) =>
    tasks.some((t) => t.categoryKey === customKey(roleId));

  const leaderTasksByLeader = useMemo(() => {
    const map = new Map<string, LeaderTask[]>();
    leaders.forEach((l) => map.set(l.id, []));
    tasks.forEach((t) => {
      if (!t.assignedLeaderId) return;
      const list = map.get(t.assignedLeaderId) ?? [];
      list.push(t);
      map.set(t.assignedLeaderId, list);
    });
    map.forEach((list, id) => {
      list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      map.set(id, list);
    });
    return map;
  }, [tasks, leaders]);

  const addLeader = () => {
    const name = newLeaderName.trim();
    if (!name) {
      setNewLeaderNameInvalid(true);
      return;
    }
    setNewLeaderNameInvalid(false);
    setLeaders((list) => [
      ...list,
      { id: `ldr-${Date.now()}`, name, isActive: true, eventAttendance: {} },
    ]);
    setNewLeaderName("");
  };

  const deleteLeader = (row: LeaderEntry) => {
    const assigned = tasks.some((t) => t.assignedLeaderId === row.id);
    if (assigned) {
      window.alert("Unassign or reassign this leader’s tasks before removing them.");
      return;
    }
    if (!window.confirm(`Remove “${row.name}” from the leaders list?`)) return;
    setLeaders((list) => list.filter((l) => l.id !== row.id));
  };

  const toggleLeaderActive = (id: string) => {
    setLeaders((list) =>
      list.map((l) => (l.id === id ? { ...l, isActive: !l.isActive } : l)),
    );
  };

  const setLeaderEventPresence = (
    leaderId: string,
    eventId: string,
    value: "" | LeaderEventPresence,
  ) => {
    setLeaders((list) =>
      list.map((l) => {
        if (l.id !== leaderId) return l;
        const next = { ...l.eventAttendance };
        if (value === "") delete next[eventId];
        else next[eventId] = value;
        return { ...l, eventAttendance: next };
      }),
    );
  };

  const activeLeadersFirst = useMemo(() => {
    return [...leaders].sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [leaders]);

  const addTask = () => {
    const title = taskTitle.trim();
    if (!title) {
      setNewTaskTitleInvalid(true);
      return;
    }
    setNewTaskTitleInvalid(false);
    const now = new Date().toISOString();
    const by = editorStamp();
    const row: LeaderTask = {
      id: `task-${Date.now()}`,
      title,
      notes: taskNotes.trim(),
      categoryKey: taskCategoryKey,
      assignedLeaderId: taskAssignLeaderId,
      dueDate: taskDue || "",
      linkedEventId: taskLinkedEventId,
      status: taskStatus,
      createdAt: now,
      createdBy: by,
      lastEditedAt: now,
      lastEditedBy: by,
    };
    setTasks((t) => [row, ...t]);
    setTaskTitle("");
    setTaskNotes("");
    setTaskAssignLeaderId("");
    setTaskDue("");
    setTaskLinkedEventId("");
    setTaskStatus("open");
  };

  const startEditTask = (row: LeaderTask) => {
    setTaskEditTitleInvalid(false);
    setEditingTaskId(row.id);
    setTaskEditDraft({
      title: row.title,
      notes: row.notes,
      categoryKey: row.categoryKey,
      assignedLeaderId: row.assignedLeaderId ?? "",
      dueDate: row.dueDate,
      linkedEventId: row.linkedEventId ?? "",
      status: row.status,
    });
  };

  const saveTaskEdit = () => {
    if (!editingTaskId || !taskEditDraft) return;
    const title = taskEditDraft.title.trim();
    if (!title) {
      setTaskEditTitleInvalid(true);
      return;
    }
    setTaskEditTitleInvalid(false);
    const now = new Date().toISOString();
    const by = editorStamp();
    setTasks((list) =>
      list.map((t) =>
        t.id === editingTaskId
          ? {
              ...t,
              title,
              notes: taskEditDraft.notes.trim(),
              categoryKey: taskEditDraft.categoryKey,
              assignedLeaderId: taskEditDraft.assignedLeaderId,
              dueDate: taskEditDraft.dueDate,
              linkedEventId: taskEditDraft.linkedEventId,
              status: taskEditDraft.status,
              lastEditedAt: now,
              lastEditedBy: by,
            }
          : t,
      ),
    );
    setEditingTaskId(null);
    setTaskEditDraft(null);
  };

  const deleteTask = (id: string) => {
    if (!window.confirm("Remove this assignment?")) return;
    setTasks((t) => t.filter((row) => row.id !== id));
    if (editingTaskId === id) {
      setEditingTaskId(null);
      setTaskEditDraft(null);
      setTaskEditTitleInvalid(false);
    }
  };

  const addCustomRole = () => {
    const label = newRoleLabel.trim();
    if (!label) {
      setNewRoleLabelInvalid(true);
      return;
    }
    setNewRoleLabelInvalid(false);
    const now = new Date().toISOString();
    const by = editorStamp();
    const id = `role-${Date.now()}`;
    setCustomRoles((r) => [
      ...r,
      {
        id,
        label,
        createdAt: now,
        createdBy: by,
        lastEditedAt: now,
        lastEditedBy: by,
      },
    ]);
    setNewRoleLabel("");
    setTaskCategoryKey(customKey(id));
  };

  const startEditRole = (row: CustomRole) => {
    setRoleEditLabelInvalid(false);
    setEditingRoleId(row.id);
    setRoleEditLabel(row.label);
  };

  const saveRoleEdit = () => {
    if (!editingRoleId) return;
    const label = roleEditLabel.trim();
    if (!label) {
      setRoleEditLabelInvalid(true);
      return;
    }
    setRoleEditLabelInvalid(false);
    const now = new Date().toISOString();
    const by = editorStamp();
    setCustomRoles((list) =>
      list.map((r) =>
        r.id === editingRoleId
          ? { ...r, label, lastEditedAt: now, lastEditedBy: by }
          : r,
      ),
    );
    setEditingRoleId(null);
    setRoleEditLabel("");
  };

  const deleteRole = (row: CustomRole) => {
    if (roleInUse(row.id)) {
      window.alert(
        "This role is used by one or more tasks. Reassign or delete those tasks first.",
      );
      return;
    }
    if (!window.confirm(`Delete custom role “${row.label}”?`)) return;
    setCustomRoles((r) => r.filter((x) => x.id !== row.id));
    if (taskCategoryKey === customKey(row.id)) setTaskCategoryKey("other");
    if (editingRoleId === row.id) {
      setEditingRoleId(null);
      setRoleEditLabel("");
    }
  };

  const tabClass = (active: boolean) =>
    `h-10 rounded-lg px-4 text-sm font-medium transition ${
      active
        ? "bg-brand-blue text-white shadow-soft"
        : "border border-slate-300 bg-white text-slate-700 hover:border-brand-blue hover:text-brand-blue"
    }`;

  const btnPrimary =
    "inline-flex h-11 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue";
  const btnGhost =
    "inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue";

  const statusPill = (s: TaskStatus) => {
    const map = {
      open: "border-slate-300 bg-slate-50 text-slate-700",
      in_progress: "border-amber-300 bg-amber-50 text-amber-900",
      done: "border-emerald-300 bg-emerald-50 text-emerald-900",
    };
    return `rounded-full border px-2.5 py-0.5 text-xs font-semibold ${map[s]}`;
  };

  const tasksByLinkedEventId = useMemo(() => {
    const m = new Map<string, LeaderTask[]>();
    for (const t of tasks) {
      const id = t.linkedEventId?.trim();
      if (!id) continue;
      const list = m.get(id) ?? [];
      list.push(t);
      m.set(id, list);
    }
    m.forEach((list) => {
      list.sort((a, b) => {
        const ad = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const bd = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        if (ad !== bd) return ad - bd;
        return a.title.localeCompare(b.title);
      });
    });
    return m;
  }, [tasks]);

  /** Ministry events plus any event id still referenced by a task (e.g. removed from calendar). */
  const eventsForRosterStrip = useMemo(() => {
    const ids = new Set<string>();
    sortedEvents.forEach((e) => ids.add(e.id));
    tasksByLinkedEventId.forEach((_, id) => ids.add(id));
    return [...ids]
      .map((id) => {
        const ev = sortedEvents.find((e) => e.id === id);
        const count = tasksByLinkedEventId.get(id)?.length ?? 0;
        return {
          id,
          shortLabel: ev ? ev.name : "Removed event",
          sub: ev ? formatLongDate(ev.date) : undefined,
          sortKey: ev ? new Date(ev.date).getTime() : Number.MAX_SAFE_INTEGER,
          count,
        };
      })
      .sort((a, b) => a.sortKey - b.sortKey || a.shortLabel.localeCompare(b.shortLabel));
  }, [sortedEvents, tasksByLinkedEventId]);

  useEffect(() => {
    if (!rosterEventId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRosterEventId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rosterEventId]);

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      const da = a.dueDate ? new Date(`${a.dueDate}T00:00:00`).getTime() : Infinity;
      const db = b.dueDate ? new Date(`${b.dueDate}T00:00:00`).getTime() : Infinity;
      if (da !== db) return da - db;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks]);

  const assigneeSelect = (
    value: string,
    onChange: (v: string) => void,
    className: string,
  ) => (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      <option value="">Unassigned</option>
      {activeLeadersFirst.map((l) => (
        <option key={l.id} value={l.id}>
          {l.name}
          {!l.isActive ? " (inactive)" : ""}
        </option>
      ))}
    </select>
  );

  return (
    <AppShell
      title="For Leaders"
      subtitle="Assignments opens first — pick the ministry event, then roles and owners. Maintain your leaders list in the Leaders tab."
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
          Replaced by signed-in leader when Supabase Auth is connected.
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={tabClass(mainTab === "tasks")} onClick={() => setMainTab("tasks")}>
          Assignments
        </button>
        <button type="button" className={tabClass(mainTab === "leaders")} onClick={() => setMainTab("leaders")}>
          Leaders
        </button>
        <button type="button" className={tabClass(mainTab === "roles")} onClick={() => setMainTab("roles")}>
          Custom roles
        </button>
      </div>

      {mainTab === "leaders" && (
        <section className="space-y-6">
          <div className="glass-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Add leader</h2>
            <p className="mt-1 text-sm text-slate-500">
              Names appear in the Assignments &quot;Assigned to&quot; dropdown. Inactive leaders
              stay in history but are marked in the list.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="min-w-0 flex-1 space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Name
                  <RequiredStar />
                </span>
                <input
                  type="text"
                  value={newLeaderName}
                  onChange={(e) => {
                    setNewLeaderName(e.target.value);
                    if (newLeaderNameInvalid && e.target.value.trim()) setNewLeaderNameInvalid(false);
                  }}
                  placeholder="e.g. Ate Mara Cruz"
                  aria-invalid={newLeaderNameInvalid}
                  aria-describedby={newLeaderNameInvalid ? "new-leader-name-error" : undefined}
                  className={fieldControlClass(newLeaderNameInvalid)}
                />
                {newLeaderNameInvalid ? (
                  <span id="new-leader-name-error" className="text-xs text-rose-600">
                    Enter a name before adding.
                  </span>
                ) : null}
              </label>
              <button type="button" onClick={addLeader} className={btnPrimary}>
                Add to list
              </button>
            </div>
          </div>

          <div className="glass-card overflow-hidden p-0">
            <div className="border-b border-slate-200 bg-white/60 px-5 py-4 sm:px-6">
              <h2 className="text-lg font-semibold text-slate-900">Leaders list</h2>
              <p className="mt-1 text-sm text-slate-500">
                Toggle <strong className="font-medium text-slate-700">Active</strong> for who is
                currently serving. Log each leader&apos;s attendance at events below; past task
                roles are listed from assignments.
              </p>
            </div>
            <div className="divide-y divide-slate-200 p-5 sm:p-6">
              {activeLeadersFirst.map((ldr) => {
                const past = leaderTasksByLeader.get(ldr.id) ?? [];
                return (
                  <div key={ldr.id} className="py-6 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-base font-semibold text-slate-900">{ldr.name}</p>
                          <button
                            type="button"
                            onClick={() => toggleLeaderActive(ldr.id)}
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition ${
                              ldr.isActive
                                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                : "border-slate-300 bg-slate-100 text-slate-600"
                            }`}
                          >
                            {ldr.isActive ? "Active" : "Inactive"}
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Click the badge to toggle active / inactive.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteLeader(ldr)}
                        className="text-sm font-medium text-rose-700 hover:underline"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Attendance at events (leaders)
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Separate from youth roll — tracks whether this leader was present at each
                        gathering.
                      </p>
                      {sortedEvents.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-500">No events to log yet.</p>
                      ) : (
                        <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-slate-200">
                          <table className="w-full min-w-[280px] text-left text-sm">
                            <thead className="sticky top-0 bg-slate-50 text-xs uppercase text-slate-500">
                              <tr>
                                <th className="px-3 py-2 font-medium">Event</th>
                                <th className="px-3 py-2 font-medium">Date</th>
                                <th className="px-3 py-2 font-medium">Presence</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {sortedEvents.map((ev) => {
                                const v = ldr.eventAttendance[ev.id] ?? "";
                                return (
                                  <tr key={ev.id} className="bg-white">
                                    <td className="px-3 py-2 font-medium text-slate-900">
                                      {ev.name}
                                    </td>
                                    <td className="px-3 py-2 text-slate-600">
                                      {formatLongDate(ev.date)}
                                    </td>
                                    <td className="px-3 py-2">
                                      <select
                                        value={v}
                                        onChange={(e) =>
                                          setLeaderEventPresence(
                                            ldr.id,
                                            ev.id,
                                            e.target.value as "" | LeaderEventPresence,
                                          )
                                        }
                                        className="h-9 w-full max-w-[140px] rounded-lg border border-slate-300 bg-white px-2 text-xs outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                                      >
                                        <option value="">—</option>
                                        {(Object.keys(presenceLabels) as LeaderEventPresence[]).map(
                                          (k) => (
                                            <option key={k} value={k}>
                                              {presenceLabels[k]}
                                            </option>
                                          ),
                                        )}
                                      </select>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Assigned roles (from tasks)
                      </p>
                      {past.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-500">
                          No assignments yet for this leader.
                        </p>
                      ) : (
                        <ul className="mt-2 space-y-2">
                          {past.map((t) => (
                            <li
                              key={t.id}
                              className="rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2 text-sm"
                            >
                              <span className="font-medium text-slate-900">
                                {resolveCategoryLabel(t.categoryKey)}
                              </span>
                              <span className="text-slate-600"> · {t.title}</span>
                              {t.linkedEventId ? (
                                <span className="mt-0.5 block text-xs text-brand-blue">
                                  {resolveEventLabel(t.linkedEventId)}
                                </span>
                              ) : null}
                              <span className="mt-0.5 block text-xs text-slate-500">
                                {statusLabels[t.status]}
                                {t.dueDate ? ` · Due ${formatLongDate(t.dueDate)}` : ""}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {mainTab === "tasks" && (
        <>
          <section className="glass-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">New assignment</h2>
            <p className="mt-1 text-sm text-slate-500">
              <strong className="font-medium text-slate-800">Start with the event</strong> so the
              task matches the right gathering. Add or edit gatherings on the{" "}
              <Link
                href="/dashboard/events"
                className="font-medium text-brand-blue underline-offset-2 hover:underline"
              >
                Events
              </Link>{" "}
              page if needed, then role and who owns it, then title and notes.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 sm:col-span-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Ministry event
                </span>
                <select
                  value={taskLinkedEventId}
                  onChange={(e) => setTaskLinkedEventId(e.target.value)}
                  className={fieldControlClass(false)}
                >
                  <option value="">Select event (optional)</option>
                  {sortedEvents.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.name} — {formatLongDate(ev.date)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Role
                </span>
                <select
                  value={taskCategoryKey}
                  onChange={(e) => setTaskCategoryKey(e.target.value)}
                  className={fieldControlClass(false)}
                >
                  {categoryOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Assigned to
                </span>
                {assigneeSelect(
                  taskAssignLeaderId,
                  setTaskAssignLeaderId,
                  fieldControlClass(false),
                )}
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Due date (optional)
                </span>
                <input
                  type="date"
                  value={taskDue}
                  onChange={(e) => setTaskDue(e.target.value)}
                  className={fieldControlClass(false)}
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Status
                </span>
                <select
                  value={taskStatus}
                  onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
                  className={fieldControlClass(false)}
                >
                  {(Object.keys(statusLabels) as TaskStatus[]).map((k) => (
                    <option key={k} value={k}>
                      {statusLabels[k]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Task title
                  <RequiredStar />
                </span>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => {
                    setTaskTitle(e.target.value);
                    if (newTaskTitleInvalid && e.target.value.trim()) setNewTaskTitleInvalid(false);
                  }}
                  placeholder="e.g. Pick up snacks before Huddle"
                  aria-invalid={newTaskTitleInvalid}
                  aria-describedby={newTaskTitleInvalid ? "new-task-title-error" : undefined}
                  className={fieldControlClass(newTaskTitleInvalid)}
                />
                {newTaskTitleInvalid ? (
                  <span id="new-task-title-error" className="text-xs text-rose-600">
                    Add a task title before saving the assignment.
                  </span>
                ) : null}
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Notes (optional)
                </span>
                <textarea
                  value={taskNotes}
                  onChange={(e) => setTaskNotes(e.target.value)}
                  rows={2}
                  placeholder="Details, contact numbers, pickup location…"
                  className={fieldTextareaClass(false)}
                />
              </label>
            </div>
            <div className="mt-4">
              <button type="button" onClick={addTask} className={btnPrimary}>
                Add assignment
              </button>
            </div>
          </section>

          <section className="glass-card overflow-hidden p-0">
            <div className="border-b border-slate-200 bg-white/60 px-5 py-4 sm:px-6">
              <h2 className="text-lg font-semibold text-slate-900">All assignments</h2>
              <p className="mt-1 text-sm text-slate-500">
                Sorted by due date. Click a ministry event to see everyone tasked for that
                gathering, or use the chips below.
              </p>
            </div>
            <div className="p-5 sm:p-6">
              {sortedTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-10 text-center text-sm text-slate-600">
                  No tasks yet. Add leaders, then create assignments here.
                </div>
              ) : (
                <>
                  {eventsForRosterStrip.length > 0 ? (
                    <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-4 sm:px-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Ministry events
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        Each chip opens the full assignment roster for that gathering (including
                        tasks created on other rows).
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {eventsForRosterStrip.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setRosterEventId(ev.id)}
                            className="inline-flex max-w-full flex-col items-start gap-0.5 rounded-xl border border-brand-blue/25 bg-white px-3 py-2 text-left text-sm shadow-sm transition hover:border-brand-blue/50 hover:bg-brand-blue/[0.04] focus-visible:outline focus-visible:ring-2 focus-visible:ring-brand-blue"
                          >
                            <span className="font-semibold text-brand-blue">{ev.shortLabel}</span>
                            {ev.sub ? (
                              <span className="text-xs font-normal text-slate-500">{ev.sub}</span>
                            ) : null}
                            <span className="text-xs text-slate-500">
                              {ev.count === 0
                                ? "No assignments linked"
                                : `${ev.count} assignment${ev.count === 1 ? "" : "s"}`}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <ul className="space-y-4">
                  {sortedTasks.map((row) => {
                    const editing = editingTaskId === row.id && taskEditDraft;
                    return (
                      <li
                        key={row.id}
                        className="rounded-xl2 border border-slate-200 bg-white p-4 sm:p-5"
                      >
                        {editing ? (
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="space-y-1 sm:col-span-2">
                              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                Ministry event
                              </span>
                              <select
                                value={taskEditDraft.linkedEventId}
                                onChange={(e) =>
                                  setTaskEditDraft((d) =>
                                    d ? { ...d, linkedEventId: e.target.value } : d,
                                  )
                                }
                                className={fieldControlClass(false)}
                              >
                                <option value="">No specific event</option>
                                {sortedEvents.map((ev) => (
                                  <option key={ev.id} value={ev.id}>
                                    {ev.name} — {formatLongDate(ev.date)}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="space-y-1">
                              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                Role
                              </span>
                              <select
                                value={taskEditDraft.categoryKey}
                                onChange={(e) =>
                                  setTaskEditDraft((d) =>
                                    d ? { ...d, categoryKey: e.target.value } : d,
                                  )
                                }
                                className={fieldControlClass(false)}
                              >
                                {categoryOptions.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="space-y-1">
                              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                Assigned to
                              </span>
                              {assigneeSelect(
                                taskEditDraft.assignedLeaderId,
                                (v) =>
                                  setTaskEditDraft((d) =>
                                    d ? { ...d, assignedLeaderId: v } : d,
                                  ),
                                fieldControlClass(false),
                              )}
                            </label>
                            <label className="space-y-1">
                              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                Due
                              </span>
                              <input
                                type="date"
                                value={taskEditDraft.dueDate}
                                onChange={(e) =>
                                  setTaskEditDraft((d) =>
                                    d ? { ...d, dueDate: e.target.value } : d,
                                  )
                                }
                                className={fieldControlClass(false)}
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                Status
                              </span>
                              <select
                                value={taskEditDraft.status}
                                onChange={(e) =>
                                  setTaskEditDraft((d) =>
                                    d
                                      ? { ...d, status: e.target.value as TaskStatus }
                                      : d,
                                  )
                                }
                                className={fieldControlClass(false)}
                              >
                                {(Object.keys(statusLabels) as TaskStatus[]).map((k) => (
                                  <option key={k} value={k}>
                                    {statusLabels[k]}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="space-y-1 sm:col-span-2">
                              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                Task title
                                <RequiredStar />
                              </span>
                              <input
                                type="text"
                                value={taskEditDraft.title}
                                onChange={(e) => {
                                  setTaskEditDraft((d) =>
                                    d ? { ...d, title: e.target.value } : d,
                                  );
                                  if (taskEditTitleInvalid && e.target.value.trim())
                                    setTaskEditTitleInvalid(false);
                                }}
                                aria-invalid={taskEditTitleInvalid}
                                aria-describedby={
                                  taskEditTitleInvalid ? "edit-task-title-error" : undefined
                                }
                                className={fieldControlClass(taskEditTitleInvalid)}
                              />
                              {taskEditTitleInvalid ? (
                                <span id="edit-task-title-error" className="text-xs text-rose-600">
                                  Add a task title before saving.
                                </span>
                              ) : null}
                            </label>
                            <label className="space-y-1 sm:col-span-2">
                              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                Notes
                              </span>
                              <textarea
                                value={taskEditDraft.notes}
                                onChange={(e) =>
                                  setTaskEditDraft((d) =>
                                    d ? { ...d, notes: e.target.value } : d,
                                  )
                                }
                                rows={2}
                                className={fieldTextareaClass(false)}
                              />
                            </label>
                            <div className="flex flex-wrap gap-2 sm:col-span-2">
                              <button type="button" onClick={saveTaskEdit} className={btnPrimary}>
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTaskId(null);
                                  setTaskEditDraft(null);
                                  setTaskEditTitleInvalid(false);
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
                                {row.linkedEventId ? (
                                  <button
                                    type="button"
                                    onClick={() => setRosterEventId(row.linkedEventId)}
                                    className="text-left text-sm font-medium text-brand-blue underline-offset-2 hover:underline focus-visible:rounded focus-visible:outline focus-visible:ring-2 focus-visible:ring-brand-blue"
                                  >
                                    Event: {resolveEventLabel(row.linkedEventId)}
                                  </button>
                                ) : (
                                  <p className="text-xs text-slate-400">No event linked</p>
                                )}
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span className="rounded-full border border-brand-maroon/30 bg-brand-maroon/5 px-2.5 py-0.5 text-xs font-semibold text-brand-maroon">
                                    {resolveCategoryLabel(row.categoryKey)}
                                  </span>
                                  <span className={statusPill(row.status)}>
                                    {statusLabels[row.status]}
                                  </span>
                                  <span className="text-sm text-slate-600">
                                    <span className="font-medium text-slate-500">Assigned:</span>{" "}
                                    {resolveLeaderName(row.assignedLeaderId)}
                                    {row.dueDate ? (
                                      <>
                                        {" "}
                                        · <span className="font-medium text-slate-500">Due:</span>{" "}
                                        {formatLongDate(row.dueDate)}
                                      </>
                                    ) : null}
                                  </span>
                                </div>
                                <p className="mt-2 font-semibold text-slate-900">{row.title}</p>
                                {row.notes ? (
                                  <p className="mt-2 text-sm text-slate-600">{row.notes}</p>
                                ) : null}
                              </div>
                              <div className="flex shrink-0 flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => startEditTask(row)}
                                  className={btnGhost}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteTask(row.id)}
                                  className="inline-flex h-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 text-sm font-medium text-rose-800 transition hover:bg-rose-100"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                            <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                              Created {formatLongDateTime(row.createdAt)} · by {row.createdBy}
                              <br />
                              Last edited {formatLongDateTime(row.lastEditedAt)} · by{" "}
                              {row.lastEditedBy}
                            </p>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
                </>
              )}
            </div>
          </section>

          {rosterEventId ? (
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4"
              onClick={() => setRosterEventId(null)}
              role="presentation"
            >
              <div
                className="max-h-[min(85vh,720px)] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="event-roster-title"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
                  <div className="min-w-0">
                    <h3 id="event-roster-title" className="text-lg font-semibold text-slate-900">
                      {(() => {
                        const ev = sortedEvents.find((e) => e.id === rosterEventId);
                        return ev ? ev.name : "Removed event";
                      })()}
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {(() => {
                        const ev = sortedEvents.find((e) => e.id === rosterEventId);
                        return ev
                          ? formatLongDate(ev.date)
                          : "This event is no longer on the calendar, but past links remain.";
                      })()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRosterEventId(null)}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
                <div className="max-h-[calc(min(85vh,720px)-88px)] overflow-y-auto px-5 py-4 sm:px-6">
                  {(() => {
                    const rosterList = tasksByLinkedEventId.get(rosterEventId) ?? [];
                    if (rosterList.length === 0) {
                      return (
                        <p className="text-sm text-slate-600">
                          No assignments are linked to this gathering yet. Link new tasks from the
                          form above, or choose this event when editing an assignment.
                        </p>
                      );
                    }
                    return (
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full min-w-[520px] text-left text-sm">
                          <thead className="sticky top-0 bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                              <th className="px-3 py-2 font-medium">Role</th>
                              <th className="px-3 py-2 font-medium">Assigned</th>
                              <th className="px-3 py-2 font-medium">Task</th>
                              <th className="px-3 py-2 font-medium">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {rosterList.map((t) => (
                              <tr key={t.id} className="align-top">
                                <td className="px-3 py-2.5 font-medium text-slate-900">
                                  {resolveCategoryLabel(t.categoryKey)}
                                </td>
                                <td className="px-3 py-2.5 text-slate-700">
                                  {resolveLeaderName(t.assignedLeaderId)}
                                </td>
                                <td className="px-3 py-2.5 text-slate-700">
                                  <span className="font-medium text-slate-900">{t.title}</span>
                                  {t.notes ? (
                                    <span className="mt-0.5 block text-xs text-slate-500">
                                      {t.notes}
                                    </span>
                                  ) : null}
                                </td>
                                <td className="px-3 py-2.5">
                                  <span className={statusPill(t.status)}>
                                    {statusLabels[t.status]}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                  <p className="mt-4 text-xs text-slate-500">
                    Manage event details on the{" "}
                    <Link
                      href="/dashboard/events"
                      className="font-medium text-brand-blue underline-offset-2 hover:underline"
                    >
                      Events
                    </Link>{" "}
                    page.
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}

      {mainTab === "roles" && (
        <section className="glass-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Custom roles</h2>
          <p className="mt-1 text-sm text-slate-500">
            Add labels beyond the presets (Transpo, Food, Host, …). They appear in the assignment
            role dropdown. Delete is blocked while a task still uses the role.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="min-w-0 flex-1 space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                New role name
                <RequiredStar />
              </span>
              <input
                type="text"
                value={newRoleLabel}
                onChange={(e) => {
                  setNewRoleLabel(e.target.value);
                  if (newRoleLabelInvalid && e.target.value.trim()) setNewRoleLabelInvalid(false);
                }}
                placeholder="e.g. First impressions, Coffee bar"
                aria-invalid={newRoleLabelInvalid}
                aria-describedby={newRoleLabelInvalid ? "new-role-label-error" : undefined}
                className={fieldControlClass(newRoleLabelInvalid)}
              />
              {newRoleLabelInvalid ? (
                <span id="new-role-label-error" className="text-xs text-rose-600">
                  Enter a role name before adding.
                </span>
              ) : null}
            </label>
            <button type="button" onClick={addCustomRole} className={btnPrimary}>
              Add role
            </button>
          </div>

          <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-500">
            Preset roles (fixed)
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {PRESET_ROLES.map((r) => (
              <li
                key={r.key}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
              >
                {r.label}
              </li>
            ))}
          </ul>

          <p className="mt-6 text-xs font-medium uppercase tracking-wide text-slate-500">
            Your custom roles
          </p>
          {customRoles.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">None yet — add one above.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {customRoles.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  {editingRoleId === row.id ? (
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={roleEditLabel}
                          onChange={(e) => {
                            setRoleEditLabel(e.target.value);
                            if (roleEditLabelInvalid && e.target.value.trim())
                              setRoleEditLabelInvalid(false);
                          }}
                          aria-invalid={roleEditLabelInvalid}
                          aria-describedby={
                            roleEditLabelInvalid ? "edit-role-label-error" : undefined
                          }
                          className={fieldControlClass(
                            roleEditLabelInvalid,
                            "!h-10 w-full max-w-md sm:flex-1",
                          )}
                        />
                        <div className="flex gap-2">
                          <button type="button" onClick={saveRoleEdit} className={btnPrimary}>
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRoleId(null);
                              setRoleEditLabel("");
                              setRoleEditLabelInvalid(false);
                            }}
                            className={btnGhost}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                      {roleEditLabelInvalid ? (
                        <p id="edit-role-label-error" className="text-xs text-rose-600">
                          Enter a role name before saving.
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{row.label}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Created {formatLongDateTime(row.createdAt)} · by {row.createdBy}
                          <br />
                          Last edited {formatLongDateTime(row.lastEditedAt)} · by {row.lastEditedBy}
                          {roleInUse(row.id) ? (
                            <span className="mt-1 block text-amber-700">
                              In use by at least one assignment.
                            </span>
                          ) : null}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => startEditRole(row)}
                          className={btnGhost}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRole(row)}
                          className="inline-flex h-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 text-sm font-medium text-rose-800 transition hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </AppShell>
  );
}
