import { NextResponse } from "next/server";

export const dynamic = "force-static";

const agentCard = {
  name: "APIL Properties AI Agent",
  version: "1.0.0",
  description:
    "AI agent for APIL Properties providing real estate discovery, property listings, ROI calculation, mortgage estimations, and investment consultation in Dubai and the UAE.",
  provider: {
    organization: "APIL Properties",
    url: "https://www.apilproperties.com",
  },
  iconUrl: "https://www.apilproperties.com/favicon.png",
  documentationUrl: "https://www.apilproperties.com/llms.txt",
  supportedInterfaces: [
    {
      url: "https://www.apilproperties.com/api/a2a",
      protocolBinding: "HTTP+JSON",
      protocolVersion: "1.0",
    },
  ],
  capabilities: {
    streaming: false,
    pushNotifications: false,
    extendedAgentCard: false,
  },
  defaultInputModes: ["application/json", "text/plain"],
  defaultOutputModes: ["application/json", "text/plain"],
  skills: [
    {
      id: "property-search",
      name: "Property Search and Discovery",
      description:
        "Search residential and luxury properties, off-plan projects, villas, penthouses, and apartments across Dubai and the UAE.",
      tags: [
        "real-estate",
        "property-search",
        "dubai",
        "uae",
        "off-plan",
        "apartments",
        "villas",
        "penthouses",
      ],
      examples: [
        "Find luxury villas for sale in Palm Jumeirah Dubai",
        "Search off-plan 2-bedroom apartments with high ROI in Dubai",
        "Browse properties for sale in Downtown Dubai",
      ],
      inputModes: ["application/json", "text/plain"],
      outputModes: ["application/json", "text/plain"],
    },
    {
      id: "investment-roi-analysis",
      name: "Real Estate Investment & ROI Analysis",
      description:
        "Calculate return on investment (ROI), rental yield forecasts, mortgage estimations, and developer payment plan comparisons.",
      tags: [
        "investment",
        "roi",
        "calculator",
        "mortgage",
        "rental-yield",
        "payment-plans",
      ],
      examples: [
        "Calculate estimated ROI for off-plan property in Downtown Dubai",
        "Compare developer payment plans for Dubai real estate investments",
        "Calculate mortgage payment breakdown for a 2,000,000 AED property",
      ],
      inputModes: ["application/json", "text/plain"],
      outputModes: ["application/json", "text/plain"],
    },
    {
      id: "market-insights",
      name: "UAE Real Estate Market Insights",
      description:
        "Access up-to-date Dubai and UAE property market trends, area price trackers, and community guides.",
      tags: [
        "market-trends",
        "price-tracker",
        "dubai-market",
        "real-estate-insights",
        "communities",
      ],
      examples: [
        "What are the highest ROI areas for real estate in Dubai?",
        "Provide current price per square foot trends for Dubai Marina",
        "Explain buying property in Dubai as an international investor",
      ],
      inputModes: ["application/json", "text/plain"],
      outputModes: ["application/json", "text/plain"],
    },
  ],
};

export function GET() {
  return NextResponse.json(agentCard, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
