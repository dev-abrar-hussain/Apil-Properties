import { NextResponse } from "next/server";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(
    {
      specVersion: "0.1.0",
      host: {
        name: "APIL Properties",
        description: "Agent-discoverable real estate information and property resources.",
      },
      entries: [
        {
          identifier: "urn:air:apilproperties.com:api:content",
          displayName: "APIL content API",
          type: "text/markdown",
          url: "/api/content",
          representativeQueries: [
            "What real estate content and property information does APIL provide?",
            "Find APIL's machine-readable site knowledge.",
          ],
        },
        {
          identifier: "urn:air:apilproperties.com:api:catalog",
          displayName: "APIL API catalog",
          type: "application/linkset+json",
          url: "/.well-known/api-catalog",
          representativeQueries: [
            "What APIs are available from APIL Properties?",
            "Discover APIL's machine-readable API resources.",
          ],
        },
        {
          identifier: "urn:air:apilproperties.com:a2a:agent-card",
          displayName: "APIL A2A Agent Card",
          type: "application/json",
          url: "/.well-known/agent-card.json",
          representativeQueries: [
            "What are the agent-to-agent (A2A) capabilities of APIL Properties?",
            "Discover APIL's A2A Agent Card and skills.",
          ],
        },
      ],
    },
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
