import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-static";

export async function GET() {
  try {
    // Keep the existing agent-facing site map as the canonical markdown source.
    const filePath = path.join(process.cwd(), "public", "llms.txt");
    const markdown = await fs.readFile(filePath, "utf8");
    const tokenCount = Math.ceil(markdown.length / 4);

    return new NextResponse(markdown, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Vary": "Accept",
        "X-Markdown-Tokens": tokenCount.toString(),
        "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
      },
    });
  } catch (error) {
    console.error("Error serving markdown content:", error);
    return new NextResponse("Error reading markdown content", { status: 500 });
  }
}
