import { AuthShell } from "@/components/auth/auth-shell";
import { AuthFormBoundary } from "@/components/auth/auth-form-boundary";

export default function ForgotPasswordPage() {
  return <AuthShell title="Reset your password" description="Enter your account email and we’ll send a reset link if it belongs to an active account."><AuthFormBoundary mode="forgot" /></AuthShell>;
}
