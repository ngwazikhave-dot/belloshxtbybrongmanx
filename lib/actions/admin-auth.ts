"use server";

import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  adminSignInEmailSchema,
  adminSignInFailureMessage,
  classifyAdminAuthFailure,
  passwordRecoveryEmailSchema,
  passwordUpdateError,
} from "@/lib/validations/admin-auth";

export type AuthState = { error: string } | null;
export type RecoveryState = { error?: string; success?: string } | null;

const recoverySuccessMessage = "If an active admin account uses that email, a recovery link will arrive shortly.";

type SupabaseServerClient = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

function logAdminAuthFailure(stage: string, error?: unknown) {
  const details = typeof error === "object" && error !== null
    ? error as { code?: unknown; status?: unknown }
    : null;
  console.error("[admin-auth] Sign-in issue", {
    stage,
    code: typeof details?.code === "string" ? details.code : undefined,
    status: typeof details?.status === "number" ? details.status : undefined,
  });
}

async function clearAdminAuthSession(supabase: SupabaseServerClient) {
  try {
    await supabase.auth.signOut();
  } catch {
    // Keep the sign-in response safe even if session cleanup fails.
  }
}

export async function signInAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const parsedEmail = adminSignInEmailSchema.safeParse(formData.get("email"));
  const password = String(formData.get("password") ?? "");
  if (!parsedEmail.success || !password) return { error: adminSignInFailureMessage("invalid_credentials") };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Authentication is not configured." };

  let userId: string | null = null;
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: parsedEmail.data, password });
    if (error) {
      logAdminAuthFailure("password_sign_in", error);
      return { error: adminSignInFailureMessage(classifyAdminAuthFailure(error)) };
    }
    // The successful password exchange already returned the authenticated user.
    // Avoid re-reading the newly written cookie just to get the same user id.
    userId = data.user?.id ?? null;
  } catch (error) {
    logAdminAuthFailure("password_sign_in", error);
    return { error: adminSignInFailureMessage("temporarily_unavailable") };
  }

  if (!userId) {
    logAdminAuthFailure("session_user_missing");
    await clearAdminAuthSession(supabase);
    return { error: adminSignInFailureMessage("session_verification") };
  }

  let profile: { is_active: boolean; role: string } | null = null;
  let profileError: { code?: string } | null = null;
  try {
    const result = await supabase
      .from("admin_profiles")
      .select("is_active,role")
      .eq("auth_user_id", userId)
      .maybeSingle();
    profile = result.data;
    profileError = result.error;
  } catch (error) {
    logAdminAuthFailure("admin_profile_lookup", error);
    await clearAdminAuthSession(supabase);
    return { error: adminSignInFailureMessage("profile_verification") };
  }

  if (profileError) {
    logAdminAuthFailure("admin_profile_lookup", profileError);
    await clearAdminAuthSession(supabase);
    return { error: adminSignInFailureMessage("profile_verification") };
  }

  if (!profile?.is_active || (profile.role !== "owner" && profile.role !== "manager")) {
    await clearAdminAuthSession(supabase);
    return { error: adminSignInFailureMessage("admin_access_denied") };
  }

  redirect("/admin");
}

export async function requestPasswordRecoveryAction(_state: RecoveryState, formData: FormData): Promise<RecoveryState> {
  const parsedEmail = passwordRecoveryEmailSchema.safeParse(formData.get("email"));
  if (!parsedEmail.success) return { error: "Enter a valid email address." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Password recovery is not configured. Contact the store administrator." };

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) return { error: "Password recovery is not configured. Contact the store administrator." };

  let redirectTo: string;
  try {
    redirectTo = new URL("/admin/auth/callback", siteUrl).toString();
  } catch {
    return { error: "Password recovery is not configured. Contact the store administrator." };
  }

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(parsedEmail.data, { redirectTo });
    if (error) console.error("Password recovery request could not be completed.");
  } catch {
    // Keep the response identical whether or not an account exists to avoid email enumeration.
    console.error("Password recovery request could not be completed.");
  }

  return { success: recoverySuccessMessage };
}

export async function updateAdminPasswordAction(_state: RecoveryState, formData: FormData): Promise<RecoveryState> {
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");
  const validationError = passwordUpdateError(password, confirmation);
  if (validationError) return { error: validationError };

  const admin = await getAdminSession();
  if (!admin) return { error: "Your recovery link has expired. Request a new one and try again." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Authentication is not configured." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Password update failed. The link may have expired or the password may not meet the account requirements. Try again or request a new link." };

  redirect("/admin");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}
