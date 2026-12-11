import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

/**
 * Content Security Policy. Inline scripts are allowed because Next.js emits
 * inline bootstrap scripts for statically cached pages; every other source is
 * an explicit allow-list. Add a host here when you add a third-party embed.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://i.ytimg.com https://www.google-analytics.com https://www.googletagmanager.com",
  "font-src 'self' data:",
  // Videos: files on this site (public/videos) and the media library's storage.
  "media-src 'self' https://*.supabase.co",
  `connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com${isDev ? " ws: http://localhost:*" : ""}`,
  "frame-src 'self' https://www.youtube-nocookie.com https://www.google.com https://calendly.com https://cal.com https://app.cal.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    // The proxy (session refresh on /api/admin) buffers request bodies up to this size. Local
    // development uploads videos through the server; production sends them straight to storage.
    proxyClientMaxBodySize: "60mb",
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75, 85],
    deviceSizes: [360, 430, 640, 768, 1024, 1280, 1536, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  // Brand files renamed when they were recoloured (files under /images are cached for a year);
  // the old addresses keep working for anything that still points at them.
  async redirects() {
    return [
      // One address for the site (11 December 2026): www goes to butterflycoachingacademy.com, path and query kept.
      {
        source: "/:path(.*)",
        has: [{ type: "host", value: "www.butterflycoachingacademy.com" }],
        destination: "https://butterflycoachingacademy.com/:path",
        permanent: true,
      },
      { source: "/images/brand/bca-logo-on-light.svg", destination: "/images/brand/bca-logo-mid-gray.svg", permanent: true },
      { source: "/images/brand/bca-mark.svg", destination: "/images/brand/bca-mark-mid-gray.svg", permanent: true },
      // The old WordPress site's tag, category and author archives (in its sitemap), for when the
      // domain moves here: each goes to the matching blog listing, page numbers included.
      { source: "/tag/:slug/page/:n/", destination: "/blog/tag/:slug/?page=:n", permanent: true },
      { source: "/tag/:slug/", destination: "/blog/tag/:slug/", permanent: true },
      { source: "/category/:slug/page/:n/", destination: "/blog/category/:slug/?page=:n", permanent: true },
      { source: "/category/:slug/", destination: "/blog/category/:slug/", permanent: true },
      { source: "/author/:name/:rest*", destination: "/blog/", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
