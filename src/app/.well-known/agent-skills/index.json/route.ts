import { NextResponse } from "next/server";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(
    {
      $schema: "https://agentskills.io/schemas/agent-skills-index.json",
      skills: [
        {
          name: "apil-discovery",
          type: "documentation",
          description: "Discover APIL's machine-readable catalogs and public content API.",
          url: "/.well-known/agent-skills/apil-discovery/SKILL.md",
          sha256: "281c245ccd1b3a57e089c031df73f4c048279afe69046a0ce444f45fb3002c1a",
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
