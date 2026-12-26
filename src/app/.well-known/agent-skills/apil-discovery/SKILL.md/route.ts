import { NextResponse } from "next/server";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(
    "# APIL discovery\n\nUse /.well-known/ai-catalog.json and /.well-known/api-catalog to discover APIL's public machine-readable resources.\n",
    {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
