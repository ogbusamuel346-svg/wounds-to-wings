import { AuthShell } from "@/components/auth/auth-shell";
import { AuthFormBoundary } from "@/components/auth/auth-form-boundary";

export default function RegisterPage() {
  return <AuthShell title="Create your account" description="Join SamEduHub to practise, review answers, and follow your progress."><AuthFormBoundary mode="register" /></AuthShell>;
}
