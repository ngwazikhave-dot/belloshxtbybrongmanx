"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordRecoveryAction, type RecoveryState } from "@/lib/actions/admin-auth";
import { Input, Label } from "@/components/ui/form";
import { SoapBubbleButton } from "@/components/soap-bubble";

export function RecoveryRequestForm() {
  const [state, formAction, pending] = useActionState<RecoveryState, FormData>(requestPasswordRecoveryAction, null);

  return (
    <form action={formAction} className="mt-8 grid gap-4">
      <div>
        <Label htmlFor="email">Admin email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
      </div>
      {state?.error ? <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{state.error}</p> : null}
      {state?.success ? <p role="status" className="rounded-xl border border-sand bg-paper p-3 text-sm text-charcoal">{state.success}</p> : null}
      <SoapBubbleButton type="submit" disabled={pending} className="px-4 text-sm font-medium">
        {pending ? "Sending…" : "Send recovery link"}
      </SoapBubbleButton>
      <Link href="/admin/login" className="text-center text-sm underline underline-offset-4">Back to sign in</Link>
    </form>
  );
}
