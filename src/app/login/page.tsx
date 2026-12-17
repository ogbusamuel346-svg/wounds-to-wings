import { AuthShell } from "@/components/auth/auth-shell";
import { AuthFormBoundary } from "@/components/auth/auth-form-boundary";

export default function LoginPage() {
  return <AuthShell title="Welcome back" description="Sign in to continue your Wounds to Wings preparation." showBackLink><AuthFormBoundary mode="login" /></AuthShell>;
}
