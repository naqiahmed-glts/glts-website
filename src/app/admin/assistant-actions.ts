"use server";

import { requireAdmin } from "@/lib/admin-session";
import { answer, type Reply, type Turn } from "@/lib/crm/assistant";
import { today } from "@/lib/crm/calc";
import * as data from "@/lib/crm/data";

const MAX_QUESTION = 1000;

/** Answers the last turn. The conversation lives only in the browser: nothing is saved here. */
export async function askAssistant(turns: Turn[]): Promise<Reply> {
  await requireAdmin();
  const list = (Array.isArray(turns) ? turns : []).filter((t) => (t?.role === "user" || t?.role === "assistant") && typeof t.text === "string" && t.text.trim());
  const question = list.at(-1);
  if (question?.role !== "user") return { ok: false, text: "Type a question first." };
  if (question.text.length > MAX_QUESTION) return { ok: false, text: `Keep the question under ${MAX_QUESTION} characters.` };
  try {
    // Earlier turns are shortened, because free AI plans allow little text a minute.
    const earlier = list.slice(0, -1).slice(-6).map((t) => ({ role: t.role, text: t.text.slice(0, 700) }));
    return await answer([...earlier, { role: "user", text: question.text }], data, today());
  } catch {
    // data.ts has already logged why.
    return { ok: false, text: "The CRM records could not be read. Try again in a moment." };
  }
}
