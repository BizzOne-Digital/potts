import { AdminProvider } from "@/components/admin/AdminProvider";
import { Sidebar } from "@/components/admin/Sidebar";
import { requireAdminPage } from "@/lib/auth/session";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <AdminProvider csrfToken={admin.csrfToken}>
      <div className="min-h-dvh bg-mist lg:flex">
        <Sidebar email={admin.email} />
        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:py-9"><div className="mx-auto max-w-[76rem]">{children}</div></main>
      </div>
    </AdminProvider>
  );
}
