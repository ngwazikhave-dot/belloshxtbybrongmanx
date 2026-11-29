import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ResetPasswordForm } from "@/components/admin/reset-password-form";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Set a new password", robots: { index: false, follow: false } };
export const instant = false;

export default async function AdminResetPasswordPage() {
  await connection();
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login?recovery=invalid");

  return (
    <div className="grid min-h-screen place-items-center bg-charcoal px-4">
      <div className="w-full max-w-sm rounded-[20px] border border-sand bg-card p-6">
        <p className="font-display text-2xl">BELLO$HXT</p>
        <p className="mt-1 text-[9px] tracking-[.24em] text-stone">BY BRONGMAN · ADMIN</p>
        <h1 className="mt-6 font-display text-3xl">Set a new password.</h1>
        <p className="mt-2 text-sm text-stone">Choose a strong password for your admin account.</p>
        <ResetPasswordForm />
      </div>
    </div>
  );
}
