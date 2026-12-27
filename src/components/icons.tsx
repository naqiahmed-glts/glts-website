const paths = {
  phone: "M5 4h4l1.5 5-2.2 1.6a12 12 0 0 0 5.1 5.1L15 13.5l5 1.5v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1Z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  pin: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21ZM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  whatsapp: "M4 20l1.300-4.200A8 8 0 1 1 8.500 19ZM9 8.500c-.4 3.500 2.900 6.800 6.400 6.500l.4-1.700-2-1-.9.8a5 5 0 0 1-2.200-2.200l.8-.9-1-2Z",
  facebook: "M14 21v-8h2.700l.5-3.200H14V7.900c0-1.100.5-1.700 1.700-1.700h1.600V3.300A17 17 0 0 0 15 3.100c-2.500 0-4.100 1.500-4.100 4.300v2.400H8V13h2.900v8",
  instagram: "M8 3.500h8A4.500 4.500 0 0 1 20.500 8v8a4.500 4.500 0 0 1-4.500 4.500H8A4.500 4.500 0 0 1 3.500 16V8A4.500 4.500 0 0 1 8 3.500ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17 7h.01",
  arrow: "M5 12h14M13 6l6 6-6 6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.500 4.500",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  chevron: "M6 9l6 6 6-6",
  check: "M5 12.500l4.500 4.500L19 7.500",
  // Admin
  overview: "M4 4h7v7H4zM14 4h6v4h-6zM14 11h6v9h-6zM4 14h7v6H4z",
  clients: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.300a3.500 3.500 0 0 1 0 6.400M18 14.500c2.200.8 3.500 2.800 3.500 5.500",
  quotation: "M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h4",
  invoice: "M5 3v18l2.500-1.500L10 21l2-1.500 2 1.500 2.500-1.500L19 21V3zM9 8h6M9 12h6",
  stock: "M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9",
  cashflow: "M7 20V5M3.500 8.500L7 5l3.500 3.500M17 4v15M13.500 15.500L17 19l3.500-3.500",
  expenses: "M3 4h2.500l2 11h10l2-8H6.100M9 19.500h.01M16.500 19.500h.01",
  salaries: "M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6.500 12h.01M17.500 12h.01",
  staff: "M5 5h14v16H5zM10 5V3h4v2M12 13a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400ZM8.500 18c.4-1.900 1.800-3 3.500-3s3.100 1.100 3.500 3",
  accounts: "M3 9.500L12 4l9 5.500zM5.500 10v7M10 10v7M14 10v7M18.500 10v7M3 20h18",
  requests: "M4 5h16v14H4zM4 13h4.500l1.500 2.500h4l1.500-2.500H20",
  signout: "M14 4H5v16h9M10 12h10M16.500 8.500L20 12l-3.500 3.500",
};

export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
