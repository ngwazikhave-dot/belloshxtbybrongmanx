"use server";

import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { passwordRecoveryEmailSchema, passwordUpdateError } from "@/lib/validations/admin-auth";

export type AuthState = { error: string } | null;
export type RecoveryState = { error?: string; success?: string } | null;

const recoverySuccessMessage = "If an active admin account uses that email, a recovery link will arrive shortly.";

export async function signInAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email or password is not valid." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Authentication is not configured." };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email or password is not valid." };

  const { data: userData } = await supabase.auth.getUser();
  const { data: profile } = userData.user
    ? await supabase.from("admin_profiles").select("is_active,role").eq("auth_user_id", userData.user.id).maybeSingle()
    : { data: null };

  if (!profile?.is_active || (profile.role !== "owner" && profile.role !== "manager")) {
    await supabase.auth.signOut();
    return { error: "Email or password is not valid." };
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
