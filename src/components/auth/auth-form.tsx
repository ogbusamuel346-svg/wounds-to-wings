"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

type Mode = "register" | "login" | "forgot" | "reset" | "verify" | "resend";

const fieldClass = "mt-1.5 block w-full min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#bd6532] focus:ring-2 focus:ring-[#f7eddb]";
const labelClass = "block text-sm font-semibold text-[#48261f]";

function PasswordField({ name, label, autoComplete, minLength }: { name: string; label: string; autoComplete: string; minLength: number }) {
  const [visible, setVisible] = useState(false);
  const id = `auth-${name}`;

  return <label className={`${labelClass} block min-w-0`} htmlFor={id}>
    {label}
    <span className="relative mt-1.5 block min-w-0">
      <input id={id} className={`${fieldClass} pr-16`} name={name} type={visible ? "text" : "password"} autoComplete={autoComplete} required minLength={minLength} maxLength={128} />
      <button type="button" onClick={() => setVisible((current) => !current)} aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`} aria-pressed={visible} className="absolute inset-y-0 right-3 my-auto h-fit rounded px-1 py-1 text-xs font-bold text-[#8b4b2c] hover:text-[#612f25] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#bd6532]">
        {visible ? "Hide" : "Show"}
      </button>
    </span>
  </label>;
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const search = useSearchParams();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries()) as Record<string, string>;
    if (mode === "reset" || mode === "verify") payload.token = search.get("token") ?? "";
    const endpoint: Record<Mode, string> = {
      register: "/api/auth/register", login: "/api/auth/login", forgot: "/api/auth/forgot-password",
      reset: "/api/auth/reset-password", verify: "/api/auth/verify-email", resend: "/api/auth/resend-verification",
    };

    try {
      const response = await fetch(endpoint[mode], {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Something went wrong. Please try again.");
      if (mode === "login") {
        router.replace(result.user?.role === "ADMIN" ? "/admin" : "/dashboard");
        router.refresh();
      } else {
        setMessage(result.message ?? "Done.");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (mode === "verify") {
    return <form onSubmit={submit} className="min-w-0 space-y-4">
      {!search.get("token") && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">This verification link is missing its token.</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      <button disabled={pending || !search.get("token")} className="w-full rounded-lg bg-[#612f25] px-4 py-3 text-sm font-bold text-white hover:bg-[#4d241d] disabled:cursor-not-allowed disabled:opacity-60">{pending ? "Verifying…" : "Verify email address"}</button>
      <p className="text-center text-sm text-slate-600"><Link className="font-semibold text-[#612f25]" href="/login">Continue to sign in</Link></p>
    </form>;
  }

  return <form onSubmit={submit} className="min-w-0 space-y-4">
    {mode === "register" && <label className={labelClass}>Full name<input className={fieldClass} name="fullName" autoComplete="name" required minLength={2} maxLength={120} /></label>}
    {(mode === "register" || mode === "login" || mode === "forgot" || mode === "resend") && <label className={labelClass}>Email address<input className={fieldClass} name="email" type="email" autoComplete="email" required maxLength={254} /></label>}
    {(mode === "register" || mode === "login" || mode === "reset") && <PasswordField name="password" label={mode === "reset" ? "New password" : "Password"} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "login" ? 1 : 10} />}
    {(mode === "register" || mode === "reset") && <PasswordField name="confirmPassword" label="Confirm password" autoComplete="new-password" minLength={10} />}
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
    <button disabled={pending} className="w-full rounded-lg bg-[#612f25] px-4 py-3 text-sm font-bold text-white hover:bg-[#4d241d] disabled:cursor-not-allowed disabled:opacity-60">
      {pending ? "Please wait…" : ({ register: "Create student account", login: "Sign in", forgot: "Send reset link", reset: "Update password", resend: "Send verification email" } as const)[mode]}
    </button>
    <div className="flex min-w-0 flex-col justify-between gap-2 text-sm sm:flex-row sm:flex-wrap">
      {mode === "login" && <><Link className="font-semibold text-[#612f25]" href="/forgot-password">Forgot password?</Link><Link className="font-semibold text-[#612f25]" href="/resend-verification">Resend verification</Link></>}
      {(mode === "register" || mode === "resend") && <Link className="font-semibold text-[#612f25]" href="/login">Already have an account? Sign in</Link>}
      {mode === "forgot" && <Link className="font-semibold text-[#612f25]" href="/login">Back to sign in</Link>}
      {mode === "reset" && <Link className="font-semibold text-[#612f25]" href="/login">Back to sign in</Link>}
    </div>
  </form>;
}
