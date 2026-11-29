import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };
export const instant = false;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getAdminSession();
  if (session) redirect("/admin");
  const params = await searchParams;
  const recoveryError = params.recovery === "invalid";

  return (
    <div className="grid min-h-screen place-items-center bg-charcoal px-4">
      <div className="w-full max-w-sm rounded-[20px] border border-sand bg-card p-6">
        <p className="font-display text-2xl">BELLO$HXT</p>
        <p className="mt-1 text-[9px] tracking-[.24em] text-stone">BY BRONGMAN · ADMIN</p>
        <h1 className="mt-6 font-display text-3xl">Sign in.</h1>
        <p className="mt-2 text-sm text-stone">Administrators only. There is no public sign-up.</p>
        <LoginForm recoveryError={recoveryError} />
      </div>
    </div>
  );
}
