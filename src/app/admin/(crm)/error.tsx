"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="max-w-xl">
      <h1>This page could not be loaded</h1>
      <p className="mt-4 text-pale">The database did not answer as expected. If the CRM was only just installed, run supabase/crm.sql and then supabase/stock.sql in the Supabase SQL Editor first. The server log has the exact cause.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6">Try again</button>
    </div>
  );
}
