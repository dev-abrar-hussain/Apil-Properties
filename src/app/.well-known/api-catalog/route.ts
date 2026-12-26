import { NextResponse } from "next/server";

export const dynamic = "force-static";

/**
 * Machine-readable API catalog advertised by the homepage Link header.
 * The response uses the linkset shape defined by RFC 9727.
 */
export function GET() {
  return NextResponse.json(
    {
      linkset: [
        {
          anchor: "/api/content",
          "service-doc": [
            {
              href: "/api/content",
              type: "text/markdown",
              title: "APIL content and knowledge API",
            },
          ],
        },
        {
          anchor: "/api/google-rating",
          "service-doc": [
            {
              href: "/api/google-rating",
              type: "application/json",
              title: "APIL Google rating API",
            },
          ],
        },
      ],
    },
    {
      headers: {
        "Content-Type": "application/linkset+json",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
