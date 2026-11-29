import type { Metadata } from "next";
import Link from "next/link";
import { RecoveryRequestForm } from "@/components/admin/recovery-request-form";

export const metadata: Metadata = { title: "Recover admin access", robots: { index: false, follow: false } };
export const instant = false;

export default function AdminForgotPasswordPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-charcoal px-4">
      <div className="w-full max-w-sm rounded-[20px] border border-sand bg-card p-6">
        <Link href="/admin/login" className="font-display text-2xl">BELLO$HXT</Link>
        <p className="mt-1 text-[9px] tracking-[.24em] text-stone">BY BRONGMAN · ADMIN</p>
        <h1 className="mt-6 font-display text-3xl">Recover access.</h1>
        <p className="mt-2 text-sm text-stone">Enter your admin email and, if it matches an active account, we’ll send a secure recovery link.</p>
        <RecoveryRequestForm />
      </div>
    </div>
  );
}
