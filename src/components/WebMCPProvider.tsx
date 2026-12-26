"use client";

import { useEffect } from "react";

type WebMCPContext = {
  provideContext?: (context: { tools: unknown[] }) => void | Promise<void>;
  registerTool?: (tool: unknown) => void | Promise<void>;
};

export function WebMCPProvider() {
  useEffect(() => {
    const modelContext = (navigator as Navigator & { modelContext?: WebMCPContext })
      .modelContext;
    if (!modelContext) return;

    const tools = [
      {
        name: "get_apil_content",
        description: "Retrieve APIL real-estate information and property content.",
        inputSchema: { type: "object", properties: {}, required: [] },
        async execute() {
          const response = await fetch("/api/content", {
            headers: { Accept: "text/markdown" },
          });
          return response.text();
        },
      },
      {
        name: "get_apil_api_catalog",
        description: "Discover APIL's public machine-readable APIs.",
        inputSchema: { type: "object", properties: {}, required: [] },
        async execute() {
          const response = await fetch("/.well-known/api-catalog");
          return response.json();
        },
      },
    ];

    if (typeof modelContext.provideContext === "function") {
      void modelContext.provideContext({ tools });
    } else if (typeof modelContext.registerTool === "function") {
      tools.forEach((tool) => void modelContext.registerTool?.(tool));
    }
  }, []);

  return null;
}
