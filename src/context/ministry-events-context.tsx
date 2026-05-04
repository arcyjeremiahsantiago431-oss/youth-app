"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type EventActivity = "Fellowship" | "Huddle" | "Party" | "General";

export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export type MinistryEvent = {
  id: string;
  name: string;
  date: string;
  activity: EventActivity;
  notes: string;
  createdAt: string;
  createdBy: string;
  lastEditedAt: string;
  lastEditedBy: string;
};

type AddEventInput = {
  name: string;
  date: string;
  activity: EventActivity;
  notes: string;
  createdBy: string;
};

type PatchEventInput = {
  name: string;
  date: string;
  activity: EventActivity;
  notes: string;
};

type MinistryEventsContextValue = {
  events: MinistryEvent[];
  sortedEvents: MinistryEvent[];
  rolls: Record<string, Record<string, AttendanceStatus>>;
  addEvent: (input: AddEventInput) => string;
  updateEvent: (id: string, patch: PatchEventInput, editedBy: string) => void;
  deleteEvent: (id: string) => void;
  setRollStatus: (
    eventId: string,
    youthId: string,
    status: AttendanceStatus,
  ) => void;
  markAllPresent: (eventId: string, youthIds: string[]) => void;
  resetRollToAbsent: (eventId: string, youthIds: string[]) => void;
};

const MinistryEventsContext = createContext<MinistryEventsContextValue | null>(
  null,
);

export function MinistryEventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<MinistryEvent[]>([]);
  const [rolls, setRolls] = useState<
    Record<string, Record<string, AttendanceStatus>>
  >({});

  const sortedEvents = useMemo(
    () =>
      [...events].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      ),
    [events],
  );

  const addEvent = useCallback((input: AddEventInput) => {
    const id = `evt-${Date.now()}`;
    const now = new Date().toISOString();
    const by = input.createdBy.trim() || "Unnamed leader";
    const row: MinistryEvent = {
      id,
      name: input.name.trim(),
      date: input.date,
      activity: input.activity,
      notes: input.notes.trim(),
      createdAt: now,
      createdBy: by,
      lastEditedAt: now,
      lastEditedBy: by,
    };
    setEvents((e) => [row, ...e]);
    return id;
  }, []);

  const updateEvent = useCallback(
    (id: string, patch: PatchEventInput, editedBy: string) => {
      const now = new Date().toISOString();
      const by = editedBy.trim() || "Unnamed leader";
      setEvents((list) =>
        list.map((ev) =>
          ev.id === id
            ? {
                ...ev,
                name: patch.name.trim(),
                date: patch.date,
                activity: patch.activity,
                notes: patch.notes.trim(),
                lastEditedAt: now,
                lastEditedBy: by,
              }
            : ev,
        ),
      );
    },
    [],
  );

  const deleteEvent = useCallback((id: string) => {
    setEvents((e) => e.filter((ev) => ev.id !== id));
    setRolls((r) => {
      const next = { ...r };
      delete next[id];
      return next;
    });
  }, []);

  const setRollStatus = useCallback(
    (eventId: string, youthId: string, status: AttendanceStatus) => {
      setRolls((r) => {
        const current = { ...(r[eventId] ?? {}) };
        current[youthId] = status;
        return { ...r, [eventId]: current };
      });
    },
    [],
  );

  const markAllPresent = useCallback((eventId: string, youthIds: string[]) => {
    setRolls((r) => {
      const next: Record<string, AttendanceStatus> = { ...(r[eventId] ?? {}) };
      youthIds.forEach((id) => {
        next[id] = "present";
      });
      return { ...r, [eventId]: next };
    });
  }, []);

  const resetRollToAbsent = useCallback(
    (eventId: string, youthIds: string[]) => {
      setRolls((r) => {
        const next: Record<string, AttendanceStatus> = { ...(r[eventId] ?? {}) };
        youthIds.forEach((id) => {
          next[id] = "absent";
        });
        return { ...r, [eventId]: next };
      });
    },
    [],
  );

  const value = useMemo(
    () => ({
      events,
      sortedEvents,
      rolls,
      addEvent,
      updateEvent,
      deleteEvent,
      setRollStatus,
      markAllPresent,
      resetRollToAbsent,
    }),
    [
      events,
      sortedEvents,
      rolls,
      addEvent,
      updateEvent,
      deleteEvent,
      setRollStatus,
      markAllPresent,
      resetRollToAbsent,
    ],
  );

  return (
    <MinistryEventsContext.Provider value={value}>
      {children}
    </MinistryEventsContext.Provider>
  );
}

export function useMinistryEvents() {
  const ctx = useContext(MinistryEventsContext);
  if (!ctx) {
    throw new Error("useMinistryEvents must be used within MinistryEventsProvider");
  }
  return ctx;
}
