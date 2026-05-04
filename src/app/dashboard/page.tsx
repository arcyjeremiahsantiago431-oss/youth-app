import Link from "next/link";
import AppShell from "@/components/dashboard/app-shell";

const quickStats = [
  { label: "Youth Profiles", value: "100" },
  { label: "Weekly Attendance", value: "87%" },
  { label: "Open Follow-ups", value: "12" },
  { label: "Current Balance", value: "PHP 14,250" },
];

const modules = [
  {
    name: "Youth Directory",
    description: "Track profiles, guardians, and discipleship milestones.",
    accent: "bg-brand-blue",
    href: "/dashboard/youth",
  },
  {
    name: "Events",
    description:
      "Create shared gatherings used by Attendance, Finance, and For Leaders.",
    accent: "bg-brand-maroon",
    href: "/dashboard/events",
  },
  {
    name: "Attendance",
    description: "Log event attendance and flag youth who need follow-up.",
    accent: "bg-brand-maroon",
    href: "/dashboard/attendance",
  },
  {
    name: "For Leaders",
    description: "Assign transpo, food, hosting, and custom roles with clear ownership.",
    accent: "bg-brand-yellow",
    href: "/dashboard/leaders",
  },
  {
    name: "Finance",
    description: "Manage budget, expenses, donations, and monthly balance.",
    accent: "bg-brand-blue",
    href: "/dashboard/finance",
  },
];

export default function DashboardPage() {
  return (
    <AppShell
      title="Welcome back, Leader"
      subtitle="Overview of Christ Young Ambassador Ministry activities and finance."
    >
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickStats.map((item) => (
            <article key={item.label} className="glass-card p-4 sm:p-5">
              <p className="text-xs text-slate-500 sm:text-sm">{item.label}</p>
              <p className="mt-2 text-xl font-semibold text-slate-900 sm:text-2xl">
                {item.value}
              </p>
            </article>
          ))}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {modules.map((module) => (
            <article
              key={module.name}
              className="glass-card flex h-full flex-col gap-4 p-5 sm:p-6"
            >
              <span className={`h-1.5 w-14 rounded-full ${module.accent}`} />
              <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                {module.name}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {module.description}
              </p>
              <Link
                href={module.href}
                className="mt-auto h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue"
              >
                Open Module
              </Link>
            </article>
          ))}
        </section>
    </AppShell>
  );
}
