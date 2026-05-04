"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/youth", label: "Youth" },
  { href: "/dashboard/events", label: "Events" },
  { href: "/dashboard/attendance", label: "Attendance" },
  { href: "/dashboard/finance", label: "Finance" },
  { href: "/dashboard/leaders", label: "For Leaders" },
];

type AppShellProps = {
  children: ReactNode;
  title: string;
  subtitle: string;
};

export default function AppShell({ children, title, subtitle }: AppShellProps) {
  const pathname = usePathname();

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 sm:gap-6">
        <header className="glass-card overflow-hidden">
          <div className="relative px-5 py-6 sm:px-8 sm:py-7">
            <div className="absolute inset-0 bg-gradient-to-r from-brand-maroon/10 via-brand-yellow/15 to-brand-blue/10" />
            <div className="relative space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white/95 p-2 shadow-sm">
                    <Image
                      src="/logo-icon.png"
                      alt="CYAM icon placeholder"
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-lg object-cover"
                      priority
                    />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-maroon sm:text-sm">
                      CYAM Leader Dashboard
                    </p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                      {title}
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
                  </div>
                </div>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue"
                >
                  Sign out
                </Link>
              </div>

              <nav className="flex flex-wrap gap-2">
                {links.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition ${
                        active
                          ? "bg-brand-blue text-white"
                          : "border border-slate-300 bg-white text-slate-700 hover:border-brand-blue hover:text-brand-blue"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}
