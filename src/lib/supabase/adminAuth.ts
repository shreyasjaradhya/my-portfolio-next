import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./server";

export interface AdminUser {
  id: string;
  email: string;
}

export const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "shreyasjaradhya@gmail.com").toLowerCase();

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL;
}

/**
 * Robust server-side admin authentication check for Server Components.
 * Memoized per-request with React cache() to prevent duplicate auth lookups
 * within the same render tree. Redirects to /admin/login if unauthorized.
 */
export const requireAdminAuth = cache(async (): Promise<AdminUser> => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email || !isAdminEmail(user.email)) {
    redirect("/admin/login");
  }

  return {
    id: user.id,
    email: user.email,
  };
});
