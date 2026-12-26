
import { NextResponse, type NextRequest } from "next/server";
import { goneUrls } from "./config/goneUrls";

const goneUrlSet = new Set<string>(goneUrls);

function normalizePathname(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }

  return pathname;
}

export function proxy(request: NextRequest) {
  const acceptHeader = request.headers.get("accept") || "";
  const pathname = normalizePathname(request.nextUrl.pathname);
  const pathnameWithSearch = `${pathname}${request.nextUrl.search}`;

  // Skip proxy rewrite for dedicated well-known and agent discovery routes
  // that serve their own content-type/body regardless of Accept header.
  if (pathname === "/auth.md" || pathname.startsWith("/.well-known/")) {
    return NextResponse.next();
  }

  if (!goneUrlSet.has(pathname) && !goneUrlSet.has(pathnameWithSearch)) {
    if (acceptHeader.toLowerCase().includes("text/markdown")) {
      // Serve the structured markdown representation via /api/content
      return NextResponse.rewrite(new URL("/api/content", request.url));
    }

    return NextResponse.next();
  }

  return new NextResponse("Gone", {
    status: 410,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, must-revalidate",
      "X-Robots-Tag": "noindex",
    },
  });
}

export const config = {
  matcher: [
    "/((?!api|_next|assets|sitemaps|.*\\..*).*)",
    "/_next/static/media/e4af272ccee01ff0-s.p.woff2",
    "/_next/static/media/de42cfb9a3b980ae-s.p.woff2",
    "/_next/static/media/a34f9d1faa5f3315-s.p.woff2",
    "/_next/static/media/968c529aef8f703d-s.p.woff2",
    "/_next/static/media/569ce4b8f30dc480-s.p.woff2",
  ],
};
