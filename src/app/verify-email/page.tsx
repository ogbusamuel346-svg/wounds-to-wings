import { AuthShell } from "@/components/auth/auth-shell";
import { AuthFormBoundary } from "@/components/auth/auth-form-boundary";

export default function VerifyEmailPage() {
  return <AuthShell title="Verify your email" description="Confirm the address on your account to finish registration."><AuthFormBoundary mode="verify" /></AuthShell>;
}
