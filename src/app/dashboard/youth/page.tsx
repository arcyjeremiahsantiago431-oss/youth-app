import AppShell from "@/components/dashboard/app-shell";

const youthList = [
  { name: "Andrea Santos", group: "Senior Girls", status: "Active" },
  { name: "Joshua Reyes", group: "Senior Boys", status: "Follow-up" },
  { name: "Mika Cruz", group: "Junior Mixed", status: "Active" },
  { name: "Nathan Dela Cruz", group: "Senior Boys", status: "New" },
];

export default function YouthPage() {
  return (
    <AppShell
      title="Youth Directory"
      subtitle="Profiles, group assignment, and basic discipleship tracking."
    >
      <section className="glass-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Youth List</h2>
          <button
            type="button"
            className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue"
          >
            Add Youth
          </button>
        </div>

        <div className="space-y-3">
          {youthList.map((youth) => (
            <article
              key={youth.name}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-slate-900">{youth.name}</p>
                <span className="rounded-full bg-brand-blue/10 px-2.5 py-1 text-xs font-medium text-brand-blue">
                  {youth.status}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{youth.group}</p>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
