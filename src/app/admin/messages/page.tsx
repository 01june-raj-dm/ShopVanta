import { getAdminMessages } from "@/lib/db/admin";
import { AdminMessagesClient } from "@/components/admin/AdminMessagesClient";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await getAdminMessages();
  return <AdminMessagesClient initialMessages={messages} />;
}
