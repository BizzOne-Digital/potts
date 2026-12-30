import type { Metadata } from "next";
import { AdminHeading } from "@/components/admin/parts";
import { PasswordForm, SettingsForm } from "@/components/admin/SettingsForms";
import { requireAdminPage } from "@/lib/auth/session";
import { getEditableSettings } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdminPage();
  return (
    <>
      <AdminHeading title="Settings" />
      <div className="space-y-10"><SettingsForm settings={await getEditableSettings()} /><PasswordForm /></div>
    </>
  );
}
