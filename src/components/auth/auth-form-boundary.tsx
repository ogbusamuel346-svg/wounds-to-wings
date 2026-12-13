import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";

export function AuthFormBoundary({ mode }: { mode: "register" | "login" | "forgot" | "reset" | "verify" | "resend" }) {
  return <Suspense fallback={<div className="h-12 animate-pulse rounded-lg bg-slate-100" />}><AuthForm mode={mode} /></Suspense>;
}
