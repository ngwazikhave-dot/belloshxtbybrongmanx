import "server-only";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminProfile = {
  authUserId: string;
  fullName: string;
  role: "owner" | "manager";
};

export async function getAdminSession(): Promise<AdminProfile | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return null;

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("auth_user_id,full_name,role,is_active")
    .eq("auth_user_id", userData.user.id)
    .maybeSingle();

  if (!profile?.is_active || (profile.role !== "owner" && profile.role !== "manager")) return null;

  return {
    authUserId: profile.auth_user_id,
    fullName: profile.full_name,
    role: profile.role,
  };
}

export async function requireAdminPage() {
  const profile = await getAdminSession();
  if (!profile) redirect("/admin/login");
  return profile;
}

/** For server actions: returns the profile or throws a redirect (login) / Error (forbidden). */
export async function requireAdminAction() {
  const profile = await getAdminSession();
  if (!profile) throw new Error("ADMIN_REQUIRED");
  return profile;
}
