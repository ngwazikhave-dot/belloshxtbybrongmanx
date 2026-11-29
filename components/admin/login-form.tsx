"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInAction, type AuthState } from "@/lib/actions/admin-auth";
import { Input, Label } from "@/components/ui/form";
import { SoapBubbleButton } from "@/components/soap-bubble";

export function LoginForm({ recoveryError = false }: { recoveryError?: boolean }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signInAction, null);

  return (
    <form action={formAction} className="mt-8 grid gap-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {recoveryError ? <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">That recovery link is invalid or expired. Request a new one and try again.</p> : null}
      {state?.error ? <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{state.error}</p> : null}
      <SoapBubbleButton type="submit" disabled={pending} className="px-4 text-sm font-medium">
        {pending ? "Signing in…" : "Sign in"}
      </SoapBubbleButton>
      <Link href="/admin/forgot-password" className="text-center text-sm underline underline-offset-4">Forgot your password?</Link>
    </form>
  );
}
