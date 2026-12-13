import { requirePageRole } from "@/lib/auth/session";
import { getStudentDashboardData } from "@/lib/dashboard/student-dashboard";
import { StudentDashboardView } from "@/components/dashboard/student-dashboard-view";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requirePageRole("STUDENT");
  const data = await getStudentDashboardData(user.id);
  return <StudentDashboardView user={user} data={data} />;
}
