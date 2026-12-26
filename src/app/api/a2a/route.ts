import { NextResponse } from "next/server";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(
    {
      service: "APIL Properties A2A Service Endpoint",
      version: "1.0.0",
      description:
        "Agent-to-Agent (A2A) protocol interface for APIL Properties. Use /.well-known/agent-card.json for agent card discovery.",
      documentation: "https://www.apilproperties.com/llms.txt",
      agentCard: "https://www.apilproperties.com/.well-known/agent-card.json",
      status: "active",
    },
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}

export function POST() {
  return NextResponse.json(
    {
      error: "Not implemented",
      message:
        "Direct A2A task invocation is in preview. Please refer to /.well-known/agent-card.json for available skills and capabilities.",
    },
    {
      status: 501,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    },
  );
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
