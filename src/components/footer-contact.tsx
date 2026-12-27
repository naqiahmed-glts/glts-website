"use client";

import { usePathname } from "next/navigation";
import { contactFor } from "@/content/business";
import { Icon } from "./icons";
import { SocialLinks } from "./social-links";

/** The solar page has its own numbers, email and social pages, and the footer is shared by every page. */
export function FooterContact() {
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
      {contact.emails.map((email) => (
        <a key={email} href={`mailto:${email}`} className="flex items-center gap-2.5 py-1.5 break-all hover:text-white">
          <Icon name="mail" /> {email}
        </a>
      ))}
      {contact.social && <SocialLinks links={contact.social} className="py-2" />}
    </>
  );
}
