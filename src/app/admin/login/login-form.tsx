"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="cut mt-8 grid gap-5 border border-navy-line bg-navy-deep p-5 md:p-8">
      {state && <p role="alert" className="cut-sm border border-error bg-error-deep p-4 font-semibold">{state.message}</p>}
      <div>
        <label htmlFor="username" className="mb-1.5 block font-medium">Username</label>
        <input id="username" name="username" required maxLength={200} autoComplete="username" autoCapitalize="none" spellCheck={false} defaultValue={state?.username} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block font-medium">Password</label>
        <input id="password" name="password" type="password" required maxLength={200} autoComplete="current-password" className="field" />
      </div>
      <button disabled={pending} className="btn btn-primary disabled:opacity-70">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
