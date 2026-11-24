import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminActor = {
  id: string;
  role: "owner" | "manager";
};

type AdminGuardResult = { actor: AdminActor } | { response: Response };

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/**
 * Route-handler guard: verifies a Supabase bearer token and an active admin profile.
 */
export async function requireAdmin(request: Request): Promise<AdminGuardResult> {
  const authorization = request.headers.get("authorization");
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();

  if (!accessToken) return { response: errorResponse("Authentication is required.", 401) };

  try {
    const supabase = createSupabaseAdminClient();
    const { data: userData, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !userData.user) return { response: errorResponse("Authentication is required.", 401) };

    const { data: profile, error: profileError } = await supabase
      .from("admin_profiles")
      .select("role,is_active")
      .eq("auth_user_id", userData.user.id)
      .maybeSingle();

    if (profileError) return { response: errorResponse("Unable to verify administrator access.", 500) };
    if (!profile?.is_active || (profile.role !== "owner" && profile.role !== "manager")) {
      return { response: errorResponse("Administrator access is required.", 403) };
    }

    return { actor: { id: userData.user.id, role: profile.role } };
  } catch {
    return { response: errorResponse("Unable to verify administrator access.", 500) };
  }
}

export async function getAdminSessionForServer() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}
