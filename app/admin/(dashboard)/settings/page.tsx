import { SettingsForm } from "@/components/admin/settings-form";
import { adminGetSettings } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const settings = await adminGetSettings();
  return (
    <div>
      <p className="text-xs font-semibold tracking-[.18em] text-brass">STORE</p>
      <p className="mt-2 text-sm text-stone">Changes apply on the next request. No rebuild.</p>
      <div className="mt-4"><SettingsForm settings={settings} /></div>
    </div>
  );
}
