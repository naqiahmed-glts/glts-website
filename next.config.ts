import type { NextConfig } from "next";

const APEX = "https://glts.com.pk";
const WWW = [{ type: "host" as const, value: "www.glts.com.pk" }];

/** Pages of the previous static site. See docs/redirect-map.md. */
const legacy: [string, string][] = [
  ["/index.html", "/"],
  ["/services.html", "/services"],
  ["/products.html", "/products"],
  ["/contacts.html", "/contact"],
  ["/pricing.html", "/request-quote"],
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Room for product photos, which the browser shrinks before sending.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  images: { formats: ["image/avif", "image/webp"] },
  redirects: () => [
    // www first, straight to the final URL, so no visitor is redirected twice.
    ...legacy.map(([source, to]) => ({ source, has: WWW, destination: `${APEX}${to}`, permanent: true })),
    { source: "/:path*", has: WWW, destination: `${APEX}/:path*`, permanent: true },
    ...legacy.map(([source, destination]) => ({ source, destination, permanent: true })),
  ],
  headers: () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        // Set SITE_NOINDEX=true at build time on staging.
        ...(process.env.SITE_NOINDEX === "true" ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
      ],
    },
    // Vercel's own addresses, including the production one, must not compete with glts.com.pk.
    {
      source: "/:path*",
      has: [{ type: "host", value: ".*\\.vercel\\.app" }],
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    },
    { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    // Search and filter results are not landing pages.
    ...["q", "brand", "category", "series", "availability"].map((key) => ({
      source: "/products",
      has: [{ type: "query" as const, key }],
      headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
    })),
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
