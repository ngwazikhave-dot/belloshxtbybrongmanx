import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function recoveryFailed(request: NextRequest) {
  const destination = new URL("/admin/login?recovery=invalid", request.url);
  return NextResponse.redirect(destination);
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return recoveryFailed(request);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return recoveryFailed(request);

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return recoveryFailed(request);

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("is_active,role")
    .eq("auth_user_id", data.user.id)
    .maybeSingle();

  if (!profile?.is_active || (profile.role !== "owner" && profile.role !== "manager")) {
    await supabase.auth.signOut();
    return recoveryFailed(request);
  }

  return NextResponse.redirect(new URL("/admin/reset-password", request.url));
}
