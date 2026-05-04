"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { fieldControlClass } from "@/lib/form-field-styles";
import { RequiredStar } from "@/components/form/required-star";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [attempted, setAttempted] = useState(false);

  const emailInvalid = attempted && !email.trim();
  const passwordInvalid = attempted && !password.trim();

  const trySignIn = () => {
    setAttempted(true);
    if (!email.trim() || !password.trim()) return;
    // Auth wiring comes next — UI validation only for now.
  };

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-2">
        <section className="glass-card relative overflow-hidden p-6 sm:p-8">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-maroon/10 via-brand-yellow/10 to-brand-blue/10" />
          <div className="relative space-y-4">
            <div className="inline-flex rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-sm">
              <Image
                src="/logo-main.png"
                alt="CYAM logo placeholder"
                width={180}
                height={60}
                className="h-10 w-auto object-contain sm:h-12"
                priority
              />
            </div>
            <p className="inline-flex rounded-full bg-brand-maroon/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-maroon">
              Christ Young Ambassador Ministry
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              CYAM Leader Hub
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
              Manage attendance, care follow-ups, and ministry finances in one clean workspace
              built for CYAM leaders.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <article className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs text-slate-500">Active Youth</p>
                <p className="mt-1 text-lg font-semibold">100</p>
              </article>
              <article className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs text-slate-500">This Week</p>
                <p className="mt-1 text-lg font-semibold">87% Present</p>
              </article>
              <article className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs text-slate-500">Open Tasks</p>
                <p className="mt-1 text-lg font-semibold">12</p>
              </article>
            </div>
          </div>
        </section>

        <section className="glass-card p-6 sm:p-8">
          <div className="mx-auto w-full max-w-md space-y-5">
            <div className="space-y-1">
              <h2 className="text-2xl font-semibold text-slate-900">Sign in</h2>
              <p className="text-sm text-slate-500">
                Leader-only access. Firebase auth will be connected next.
              </p>
            </div>

            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                trySignIn();
              }}
              noValidate
            >
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">
                  Email address
                  <RequiredStar />
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="leader@church.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={emailInvalid}
                  aria-describedby={emailInvalid ? "login-email-error" : undefined}
                  className={fieldControlClass(emailInvalid)}
                />
                {emailInvalid ? (
                  <p id="login-email-error" className="text-xs text-rose-600">
                    Enter your email to continue.
                  </p>
                ) : null}
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">
                  Password
                  <RequiredStar />
                </span>
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={passwordInvalid}
                  aria-describedby={passwordInvalid ? "login-password-error" : undefined}
                  className={fieldControlClass(passwordInvalid)}
                />
                {passwordInvalid ? (
                  <p id="login-password-error" className="text-xs text-rose-600">
                    Enter your password to continue.
                  </p>
                ) : null}
              </label>

              <button
                type="submit"
                className="h-11 w-full rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-brand-blue"
              >
                Sign in
              </button>
            </form>

            <div className="rounded-lg border border-brand-yellow/40 bg-brand-yellow/10 p-3 text-sm text-slate-700">
              UI demo mode: use the dashboard preview while auth is not yet wired.
            </div>

            <Link
              href="/dashboard"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition hover:border-brand-maroon hover:text-brand-maroon"
            >
              Open Dashboard Preview
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
