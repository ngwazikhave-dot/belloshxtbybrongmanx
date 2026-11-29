import { z } from "zod";

export const passwordRecoveryEmailSchema = z.string().trim().email().max(254);

export function passwordUpdateError(password: string, confirmation: string): string | null {
  if (password.length < 8) return "Use a password with at least 8 characters.";
  if (password.length > 128) return "Use a password no longer than 128 characters.";
  if (password !== confirmation) return "The passwords do not match.";
  return null;
}
