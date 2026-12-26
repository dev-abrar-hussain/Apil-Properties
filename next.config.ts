import type { NextConfig } from "next";
import redirects from "./redirects.json";

const MAX_CACHE_SECONDS = 0;//60 * 60 * 2;

const nextConfig: NextConfig = {
  serverExternalPackages: [],
  reactStrictMode: false,
  compress: true, // Enable gzip compression
  poweredByHeader: false, // Remove X-Powered-By header
  output: "standalone",

  async redirects() {
    return redirects;
  },

  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [50, 55, 60, 65, 70, 75, 80, 85, 95],
    minimumCacheTTL: MAX_CACHE_SECONDS,
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "www.apilproperties.com",
      },
      {
        protocol: "https",
        hostname: "apilproperties.com",
      },
      {
        protocol: "https",
        hostname: "ai.apilproperties.com",
      },
      {
        protocol: "https",
        hostname: "d2vz8s9a2x55ru.cloudfront.net",
      },
      {
        protocol: "https",
        hostname: "d1up4ebiscsd6l.cloudfront.net",
      },
    ],
  },

  // Add headers for better caching
  async headers() {
    return [
      {
        // Advertise machine-readable resources from the homepage using the
        // HTTP Link header defined by RFC 8288.
        source: "/",
        headers: [
          {
            key: "Link",
            value: [
              '</.well-known/api-catalog>; rel="api-catalog"',
              '</.well-known/ai-catalog.json>; rel="ai-catalog"',
              '</.well-known/agent-card.json>; rel="agent-card"',
              '</.well-known/mcp/server-card.json>; rel="mcp-server-card"',
              '</.well-known/oauth-authorization-server>; rel="oauth-authorization-server"',
              '</.well-known/oauth-protected-resource>; rel="oauth-protected-resource"',
              '</api/content>; rel="service-doc"',
              '</auth.md>; rel="service-doc"',
              '</sitemap.xml>; rel="describedby"',
            ].join(", "),
          },
        ],
      },
      {
        source: "/projects",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-cache, no-store, max-age=0, must-revalidate",
          },
        ],
      },
      {
        source: "/ar/projects",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-cache, no-store, max-age=0, must-revalidate",
          },
        ],
      },
      {
        source: "/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico)",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${MAX_CACHE_SECONDS}, must-revalidate`,
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${MAX_CACHE_SECONDS}, must-revalidate`,
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${MAX_CACHE_SECONDS}, must-revalidate`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
