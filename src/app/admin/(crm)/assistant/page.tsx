import type { Metadata } from "next";
import { AssistantChat } from "@/components/admin/assistant-chat";
import { Empty, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-session";
import { assistantSettings } from "@/lib/crm/assistant";

export const metadata: Metadata = { title: "Assistant | GLTS admin" };
export const maxDuration = 60; // Also for the action that answers.

export default async function AssistantPage() {
  await requireAdmin();
  const settings = assistantSettings();
  return (
    <>
      <PageTitle title="Assistant" text="Ask about invoices, clients, expenses, accounts or stock. It can read the records but not change them." />
      {settings ? <AssistantChat company={settings.company} /> : <Empty>The assistant is not set up yet. Add GROQ_API_KEY to the settings, then start the site again.</Empty>}
    </>
  );
}
