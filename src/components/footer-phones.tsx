"use client";

import { usePathname } from "next/navigation";
import { contactFor } from "@/content/business";
import { Icon } from "./icons";

/** The solar page has its own number, and the footer is shared by every page. */
export function FooterPhones() {
  const contact = contactFor(usePathname());
  return (
    <>
      <a href={contact.phoneHref} className="flex items-center gap-2.5 py-1.5 hover:text-white">
        <Icon name="phone" /> {contact.phoneDisplay}
      </a>
      <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 py-1.5 hover:text-white">
        <Icon name="whatsapp" /> {contact.whatsappDisplay}
        <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
      </a>
    </>
  );
}
