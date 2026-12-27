import { services } from "@/content/services";
import { Footer } from "./footer";
import { Header } from "./header";
import { ContactClickTracking } from "./tracking";

/** Header, main area and footer of the public website. The admin area has its own. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header services={services.map((s) => ({ href: `/services/${s.slug}`, label: s.name }))} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <Footer />
      <ContactClickTracking />
    </>
  );
}
