"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { askAssistant } from "@/app/admin/assistant-actions";
import type { Source } from "@/lib/crm/assistant-tools";
import { AnswerText } from "./answer-text";

type Entry = { role: "user" | "assistant"; text: string; sources?: Source[]; notes?: string[]; failed?: boolean };

const examples = ["Who owes us the most money?", "Which invoices are overdue?", "What did we spend this month?", "How much is in each account?", "Which stock items are running low?"];

export function AssistantChat({ company }: { company: string }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [question, setQuestion] = useState("");
  const [pending, start] = useTransition();
  const input = useRef<HTMLTextAreaElement>(null);
  const last = useRef<HTMLLIElement>(null);

  useEffect(() => { if (entries.length) last.current?.scrollIntoView({ block: "nearest" }); }, [entries, pending]);

  function ask(text: string) {
    const asked = text.trim();
    if (!asked || pending) return;
    // A failed question and its error are not part of the conversation.
    const kept = entries.filter((e, i) => !e.failed && !entries[i + 1]?.failed);
    const next: Entry[] = [...kept, { role: "user", text: asked }];
    setEntries(next);
    setQuestion("");
    input.current?.focus();
    start(async () => {
      const reply = await askAssistant(next.map(({ role, text }) => ({ role, text }))).catch(() => ({ ok: false as const, text: "No answer came back. Check your internet connection and try again." }));
      setEntries([...next, { role: "assistant", text: reply.text, ...(reply.ok ? { sources: reply.sources, notes: reply.notes } : { failed: true }) }]);
      if (!reply.ok) setQuestion((typed) => typed || asked);
    });
  }

  return (
    <div className="max-w-4xl">
      <ol aria-label="Conversation" aria-live="polite" className="grid gap-5">
        {entries.map((e, i) => (
          <li key={i} ref={i === entries.length - 1 ? last : undefined} className={`min-w-0 scroll-mb-8 ${e.role === "user" ? "ml-auto max-w-[85%] cut-sm bg-navy-soft px-4 py-3" : "border border-navy-line bg-navy p-5"}`}>
            <span className="sr-only">{e.role === "user" ? "You asked: " : "Assistant: "}</span>
            {e.role === "user" ? <p className="whitespace-pre-wrap wrap-anywhere">{e.text}</p> : e.failed ? <p className="font-semibold text-error">{e.text}</p> : (
              <>
                <AnswerText text={e.text} />
                {e.notes?.map((n) => <p key={n} className="mt-3 font-medium">{n}</p>)}
                <p className="mt-4 border-t border-navy-line pt-3 text-[0.9375rem] text-pale">
                  {e.sources?.length ? <>Check it here: {e.sources.map((s, n) => <span key={s.href}>{n > 0 && ", "}<Link href={s.href} className="link">{s.label}</Link></span>)}</> : "No records were looked up for this answer."}
                </p>
              </>
            )}
          </li>
        ))}
      </ol>
      <p role="status" className={pending ? "mt-5 text-mint" : "sr-only"}>{pending ? "Checking the records…" : ""}</p>

      {!entries.length && (
        <section aria-labelledby="examples">
          <h2 id="examples" className="mb-4 text-xl">Try one of these</h2>
          <ul className="flex flex-wrap gap-3">{examples.map((e) => <li key={e}><button type="button" onClick={() => ask(e)} className="btn btn-outline">{e}</button></li>)}</ul>
        </section>
      )}

      <form className="mt-8" onSubmit={(e) => { e.preventDefault(); ask(question); }}>
        <label htmlFor="question" className="mb-1 block font-medium">Your question</label>
        <textarea
          ref={input} id="question" className="field" rows={3} maxLength={1000} value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(question); } }}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button disabled={pending} className="btn btn-primary disabled:opacity-70">{pending ? "Working…" : "Ask"}</button>
          {entries.length > 0 && !pending && <button type="button" className="btn btn-outline" onClick={() => { setEntries([]); input.current?.focus(); }}>New conversation</button>}
        </div>
      </form>
      <p className="mt-6 text-[0.9375rem] text-pale">
        AI can make mistakes, so check a figure before you act on it. Your question and the records needed to answer it, such as client names and amounts, are sent to {company}. Salaries, staff loans and client contact details are left out. The conversation is gone when you leave this page.
      </p>
    </div>
  );
}
