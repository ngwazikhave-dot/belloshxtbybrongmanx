import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { connection } from "next/server";

export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · BELLO$HXT admin" },
  robots: { index: false, follow: false },
};

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const profile = await requireAdminPage();
  return (
    <div className="min-h-screen bg-paper md:flex">
      <AdminNav fullName={profile.fullName} role={profile.role} />
      <div className="min-w-0 flex-1">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
