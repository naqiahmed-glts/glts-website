"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** One listener for every phone, email and WhatsApp link on the site. */
export function ContactClickTracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element).closest?.("a")?.getAttribute("href");
      if (href?.startsWith("tel:")) track("phone_click");
      else if (href?.startsWith("mailto:")) track("email_click");
      else if (href?.startsWith("https://wa.me/")) track("whatsapp_click");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

export function TrackProductView({ id }: { id: string }) {
  useEffect(() => track("product_view", { item_id: id }), [id]);
  return null;
}
