import { AuthShell } from "@/components/auth/auth-shell";
import { AuthFormBoundary } from "@/components/auth/auth-form-boundary";

export default function ResetPasswordPage() {
  return <AuthShell title="Choose a new password" description="Use at least 10 characters. Reset links expire after 30 minutes."><AuthFormBoundary mode="reset" /></AuthShell>;
}
