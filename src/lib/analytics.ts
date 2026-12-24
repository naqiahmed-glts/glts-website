/**
 * Event hooks only. No analytics provider is installed. If one is added later
 * (after consent), it must define window.gtag. Never pass names, contact
 * details, message text or search text.
 */
export type AnalyticsEvent =
  | "service_rfq_submit"
  | "product_rfq_submit"
  | "phone_click"
  | "email_click"
  | "whatsapp_click"
  | "catalog_search"
  | "product_view";

type Gtag = (command: "event", name: string, params?: Record<string, string | number>) => void;

export function track(event: AnalyticsEvent, params?: Record<string, string | number>) {
  (window as Window & { gtag?: Gtag }).gtag?.("event", event, params);
}
