import { redirect } from "next/navigation";
import { verifyAdminAccess } from "@/lib/db/admin";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard | ShopVanta",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { authorized, profile } = await verifyAdminAccess();
  if (!authorized || !profile) {
    redirect("/login?redirect=/admin");
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-neutral-50">
      <AdminSidebar adminEmail={profile.email} />
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
