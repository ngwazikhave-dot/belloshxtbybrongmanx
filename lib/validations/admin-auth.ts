import { z } from "zod";

export const adminSignInEmailSchema = z.string().trim().email().max(254).transform((email) => email.toLowerCase());

export type AdminSignInFailure =
  | "invalid_credentials"
  | "rate_limited"
  | "temporarily_unavailable"
  | "session_verification"
  | "profile_verification"
  | "admin_access_denied";

export function classifyAdminAuthFailure(error: { status?: number; code?: string }): "invalid_credentials" | "rate_limited" | "temporarily_unavailable" {
  const code = error.code?.toLowerCase() ?? "";
  if (error.status === 429 || code.includes("rate_limit")) return "rate_limited";
  if (error.status === undefined || error.status >= 500) return "temporarily_unavailable";
  return "invalid_credentials";
}

export function adminSignInFailureMessage(reason: AdminSignInFailure): string {
  switch (reason) {
    case "rate_limited":
      return "Too many sign-in attempts. Please wait a few minutes and try again.";
    case "temporarily_unavailable":
      return "Sign-in is temporarily unavailable. Please try again shortly.";
    case "session_verification":
      return "We couldn't verify your sign-in session. Please try again.";
    case "profile_verification":
      return "Administrator access couldn't be verified right now. Please try again.";
    case "invalid_credentials":
    case "admin_access_denied":
      return "Email or password is not valid.";
  }
}

export const passwordRecoveryEmailSchema = z.string().trim().email().max(254);

export function passwordUpdateError(password: string, confirmation: string): string | null {
  if (password.length < 8) return "Use a password with at least 8 characters.";
  if (password.length > 128) return "Use a password no longer than 128 characters.";
  if (password !== confirmation) return "The passwords do not match.";
  return null;
}
