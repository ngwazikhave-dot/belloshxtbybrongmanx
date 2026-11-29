"use client";

import { useActionState } from "react";
import Link from "next/link";
import { updateAdminPasswordAction, type RecoveryState } from "@/lib/actions/admin-auth";
import { Input, Label } from "@/components/ui/form";
import { SoapBubbleButton } from "@/components/soap-bubble";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<RecoveryState, FormData>(updateAdminPasswordAction, null);

  return (
    <form action={formAction} className="mt-8 grid gap-4">
      <div>
        <Label htmlFor="password">New password</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />
        <p className="mt-1 text-xs text-stone">Use at least 8 characters.</p>
      </div>
      <div>
        <Label htmlFor="confirmation">Confirm new password</Label>
        <Input id="confirmation" name="confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />
      </div>
      {state?.error ? <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{state.error}</p> : null}
      <SoapBubbleButton type="submit" disabled={pending} className="px-4 text-sm font-medium">
        {pending ? "Updating…" : "Update password"}
      </SoapBubbleButton>
      <Link href="/admin/login" className="text-center text-sm underline underline-offset-4">Back to sign in</Link>
    </form>
  );
}
