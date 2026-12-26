import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDate, parseMoney } from "./calc";

export type FormState = { ok: boolean; message: string } | null;

/** Thrown with a message meant for the person filling in the form. */
export class Invalid extends Error {}

export function reader(form: FormData) {
  const raw = (name: string) => {
    const v = form.get(name);
    return typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim() : "";
  };
  const text = (name: string, label: string, o: { required?: boolean; max?: number } = {}) => {
    const v = raw(name);
    if (o.required && !v) throw new Invalid(`Enter ${label}.`);
    if (v.length > (o.max ?? 200)) throw new Invalid(`Keep ${label} under ${o.max ?? 200} characters.`);
    return v;
  };
  return {
    raw,
    text,
    optional: (name: string, label: string, max?: number) => text(name, label, { max }) || null,
    required: (name: string, label: string, max?: number) => text(name, label, { required: true, max }),
    amount: (name: string, label: string, o: { min?: number; max?: number; empty?: number } = {}) => {
      const v = raw(name);
      if (!v && o.empty !== undefined) return o.empty;
      const n = parseMoney(v);
      if (n === null) throw new Invalid(`Enter ${label} as a number, such as 12,500.`);
      if (n < (o.min ?? 0)) throw new Invalid(o.min === 0.01 ? `Enter ${label} above zero.` : `${label[0].toUpperCase()}${label.slice(1)} is too low.`);
      if (n > (o.max ?? 99_999_999_999)) throw new Invalid(`${label[0].toUpperCase()}${label.slice(1)} is too high.`);
      return n;
    },
    date: (name: string, label: string) => {
      const v = raw(name);
      if (!isDate(v)) throw new Invalid(`Choose ${label}.`);
      return v;
    },
    optionalDate: (name: string, label: string) => {
      const v = raw(name);
      if (v && !isDate(v)) throw new Invalid(`Check ${label}.`);
      return v || null;
    },
    id: (name: string, label: string) => {
      const v = raw(name);
      if (!isId(v)) throw new Invalid(`Choose ${label}.`);
      return v;
    },
    optionalId: (name: string) => (isId(raw(name)) ? raw(name) : null),
  };
}

export const isId = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);

/** Turns a database refusal into a sentence. Messages raised by our own checks in crm.sql are shown as they are. */
export function check(error: { code?: string; message: string } | null, duplicate = "That name is already used.") {
  if (!error) return;
  if (error.code === "23505") throw new Invalid(duplicate);
  if (error.code === "P0001") throw new Invalid(error.message);
  console.error(`CRM save failed (${error.code || "no response"})`);
  throw new Invalid(error.code ? "This could not be saved. Check the details and try again." : "The database did not answer. Check whether the entry was saved before you try again.");
}

/** Runs a save. Redirects thrown inside pass through. */
export async function save(work: () => Promise<string | void>): Promise<FormState> {
  try {
    const message = await work();
    revalidatePath("/admin", "layout");
    return { ok: true, message: message ?? "Saved." };
  } catch (error) {
    if (error instanceof Invalid) return { ok: false, message: error.message };
    throw error;
  }
}

/** Refreshes every admin page, then opens the given one. */
export function go(path: string): never {
  revalidatePath("/admin", "layout");
  redirect(path);
}
