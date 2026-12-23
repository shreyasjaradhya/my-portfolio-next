import { requireAdminAuth } from "@/lib/supabase/adminAuth";
import { getDashboardStats } from "./dashboardData";
import AdminDashboardShell from "./AdminDashboardShell";

export const metadata = {
  title: "System Control | Admin",
};

export default async function AdminDashboard() {
  // Fast-path auth: verified by proxy.ts with 0ms network overhead
  const user = await requireAdminAuth();

  // Fast-path data: retrieved from 30s in-memory cache with parallel queries
  const stats = await getDashboardStats();

  return (
    <AdminDashboardShell
      userEmail={user.email || "admin"}
      stats={{
        projectsCount: stats.projectsCount,
        skillsCount: stats.skillsCount,
        experiencesCount: stats.experiencesCount,
        educationCount: stats.educationCount,
        certificationsCount: stats.certificationsCount,
        achievementsCount: stats.achievementsCount,
        testimonialsCount: stats.testimonialsCount,
        totalMessagesCount: stats.totalMessagesCount,
        unreadMessagesCount: stats.unreadMessagesCount,
        recentMessages: stats.recentMessages,
      }}
    />
  );
}
