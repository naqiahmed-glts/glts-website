"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import logo from "../../public/images/brand/glts-logo.png";
import solarLogo from "../../public/images/brand/greenleaf-solar-symbol.png";
import { contactFor } from "@/content/business";
import { Icon } from "./icons";

const nav = [
  { href: "/", icon: "home", label: "Home" },
  { href: "/about", icon: "about", label: "About" },
  { href: "/services", icon: "services", label: "Services" },
  { href: "/solar-services", icon: "solar", label: "Solar Services" },
  { href: "/products", icon: "stock", label: "Parts Catalog" },
  { href: "/clients", icon: "projects", label: "Clients & Projects" },
  { href: "/resources", icon: "resources", label: "Resources" },
  { href: "/contact", icon: "mail", label: "Contact" },
] as const;

type Props = { services: { href: string; label: string }[] };

export function Header({ services }: Props) {
  const pathname = usePathname();
  const contact = contactFor(pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const servicesButton = useRef<HTMLButtonElement>(null);

  const close = () => {
    setMenuOpen(false);
    setServicesOpen(false);
  };

  useEffect(() => {
    if (!menuOpen && !servicesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      (menuOpen ? menuButton : servicesButton).current?.focus();
      close();
    };
    const onPointer = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen, servicesOpen]);

  // The solar page carries the solar brand; every other page carries the GLTS one.
  const onSolar = pathname === "/solar-services";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/clients" && pathname.startsWith("/projects"));

  return (
    <header ref={header} className="sticky top-0 z-40 border-b border-navy-line bg-navy-deep">
      <div className="wrap flex h-18 items-center gap-2 sm:gap-4">
        <Link href="/" onClick={close} className="mr-auto flex items-center gap-2.5">
          <Image key={String(onSolar)} src={onSolar ? solarLogo : logo} alt="" className="size-12 sm:size-14" sizes="56px" loading="eager" />
          <span className="text-sm font-display leading-tight font-semibold whitespace-nowrap sm:text-[0.9375rem]">
            {onSolar ? "GreenLeaf" : "Green Leaf"}
            <span className="block text-pale">{onSolar ? "Solar Solutions" : "Technical Services"}</span>
            <span className="sr-only">, home</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center">
            {nav.map((item) => (
              // On narrower desktops the logo is the way home, so that everything stays on one line.
              <li key={item.href} className={`relative items-center ${item.href === "/" ? "hidden min-[85rem]:flex" : "flex"}`}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`group flex h-18 flex-col items-center justify-center gap-1 border-y-2 border-transparent px-2.5 text-[0.9375rem] leading-tight font-medium whitespace-nowrap hover:text-mint ${isActive(item.href) ? "border-b-mint text-mint" : ""} ${item.href === "/services" ? "pr-0.5" : ""}`}
                >
                  <Icon name={item.icon} className={`size-5 transition-colors group-hover:text-mint ${isActive(item.href) ? "" : "text-pale"}`} />
                  {item.label}
                </Link>
                {item.href === "/services" && (
                  <>
                    <button
                      ref={servicesButton}
                      type="button"
                      aria-expanded={servicesOpen}
                      aria-controls="services-menu"
                      aria-label="Show all services"
                      onClick={() => setServicesOpen(!servicesOpen)}
                      className="grid size-8 place-items-center cut-sm hover:text-mint"
                    >
                      <Icon name="chevron" className={`size-4 transition-transform ${servicesOpen ? "rotate-180" : ""}`} />
                    </button>
                    <ul id="services-menu" hidden={!servicesOpen} className="absolute top-18 left-0 w-80 cut border border-navy-line bg-navy-deep p-2 shadow-xl">
                      {services.map((s) => (
                        <li key={s.href}>
                          <Link href={s.href} onClick={close} aria-current={pathname === s.href ? "page" : undefined} className="block cut-sm px-3 py-2.5 text-[0.9375rem] hover:bg-navy-soft">
                            {s.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <a href={contact.phoneHref} className="grid size-11 place-items-center cut-sm border border-navy-line hover:bg-navy-soft xl:hidden" aria-label={`Call ${contact.phoneDisplay}`}>
          <Icon name="phone" />
        </a>
        <Link href="/request-quote" onClick={close} className="btn btn-primary hidden min-h-11 py-2 whitespace-nowrap sm:inline-flex">
          Request a Quote
        </Link>
        <button
          ref={menuButton}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen(!menuOpen)}
          className="grid size-11 place-items-center cut-sm border border-navy-line hover:bg-navy-soft xl:hidden"
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
      </div>

      <nav id="mobile-menu" aria-label="Main" hidden={!menuOpen} className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-navy-line bg-navy-deep xl:hidden">
        <ul className="wrap py-4">
          {nav.map((item) => (
            <li key={item.href} className="border-b border-navy-soft last:border-0">
              <Link href={item.href} onClick={close} aria-current={pathname === item.href ? "page" : undefined} className={`flex min-h-12 items-center gap-3.5 text-lg font-medium ${isActive(item.href) ? "text-mint" : ""}`}>
                <Icon name={item.icon} className="size-5 text-mint" />
                {item.label}
              </Link>
              {item.href === "/services" && (
                <ul className="pb-3">
                  {services.map((s) => (
                    <li key={s.href}>
                      <Link href={s.href} onClick={close} aria-current={pathname === s.href ? "page" : undefined} className="flex min-h-11 items-center pl-8.5 text-pale">
                        {s.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
          <li className="grid gap-3 pt-5">
            <Link href="/request-quote" onClick={close} className="btn btn-primary w-full">
              Request a Quote
            </Link>
            <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full">
              <Icon name="whatsapp" /> WhatsApp {contact.whatsappDisplay}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
