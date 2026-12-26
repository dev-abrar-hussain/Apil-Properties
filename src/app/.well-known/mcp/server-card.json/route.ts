import { NextResponse } from "next/server";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(
    {
      serverInfo: {
        name: "APIL Properties MCP Server",
        version: "1.0.0",
        description: "Public APIL real-estate content and discovery tools.",
      },
      transport: {
        type: "http",
        url: "https://www.apilproperties.com/api/mcp",
      },
      capabilities: {
        tools: true,
        resources: true,
        prompts: false,
        sampling: false,
      },
      tools: [
        {
          name: "get_content",
          description: "Retrieve APIL real-estate content as Markdown.",
          inputSchema: { type: "object", properties: {}, required: [] },
        },
      ],
      authentication: { required: false },
    },
    {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
