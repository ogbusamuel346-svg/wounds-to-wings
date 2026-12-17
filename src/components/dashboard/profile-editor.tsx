"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function ProfileEditor({ fullName }: { fullName: string }) {
  const [name, setName] = useState(fullName);
  const [savedName, setSavedName] = useState(fullName);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName: name }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update your profile.");
      setName(data.user.fullName); setSavedName(data.user.fullName); setMessage("Your name has been updated."); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update your profile."); }
    finally { setBusy(false); }
  }

  return <form onSubmit={save} className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
    <label className="text-sm font-semibold text-[#33251f]">Display name<input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} required className="mt-2 block w-full rounded-xl border border-slate-200 px-4 py-2.5 font-normal" /></label>
    <button disabled={busy || name.trim() === savedName} className="rounded-xl bg-[#612f25] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "Saving…" : "Save name"}</button>
    {(message || error) && <p role={error ? "alert" : "status"} className={`text-sm sm:col-span-2 ${error ? "text-rose-700" : "text-emerald-700"}`}>{error || message}</p>}
  </form>;
}
