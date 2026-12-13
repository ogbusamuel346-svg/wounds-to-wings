import { AuthShell } from "@/components/auth/auth-shell";
import { AuthFormBoundary } from "@/components/auth/auth-form-boundary";

export default function ResendVerificationPage() {
  return <AuthShell title="Resend verification email" description="Enter the email address used to register. If it needs verification, we’ll send a fresh link."><AuthFormBoundary mode="resend" /></AuthShell>;
}
