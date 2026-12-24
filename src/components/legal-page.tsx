import { CONTENT_UPDATED } from "@/content/business";
import { PageHeader } from "./ui";

export function LegalPage({ name, path, title, sections }: { name: string; path: string; title: string; sections: { heading: string; text: string[] }[] }) {
  const date = new Date(CONTENT_UPDATED).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <PageHeader crumbs={[{ name, path }]} title={title} />
      <div className="section">
        <div className="wrap">
          <div className="max-w-3xl">
            <p className="text-pale">Last updated {date}</p>
            {sections.map((s) => (
              <section key={s.heading} className="mt-9">
                <h2 className="text-2xl">{s.heading}</h2>
                {s.text.map((t) => <p key={t} className="mt-3">{t}</p>)}
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
