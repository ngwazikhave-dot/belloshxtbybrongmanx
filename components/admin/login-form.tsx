"use client";

import { useActionState } from "react";
import { signInAction, type AuthState } from "@/lib/actions/admin-auth";
import { Input, Label } from "@/components/ui/form";
import { SoapBubbleButton } from "@/components/soap-bubble";

export function LoginForm() {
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
      {state?.error ? <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{state.error}</p> : null}
      <SoapBubbleButton type="submit" disabled={pending} className="px-4 text-sm font-medium">
        {pending ? "Signing in…" : "Sign in"}
      </SoapBubbleButton>
    </form>
  );
}
