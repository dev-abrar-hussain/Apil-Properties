import { NextResponse } from "next/server";

export const dynamic = "force-static";

/**
 * OAuth Protected Resource Metadata — /.well-known/oauth-protected-resource
 *
 * RFC 9728 metadata document that specifies the resource identifier,
 * authorized authorization servers, supported scopes, and documentation.
 *
 * Reference: https://www.rfc-editor.org/rfc/rfc9728
 */
export function GET() {
  const base = "https://www.apilproperties.com";

  const metadata = {
    resource: base,
    authorization_servers: [base],
    scopes_supported: ["content:read", "catalog:read"],
    bearer_methods_supported: ["header"],
    resource_documentation: `${base}/auth.md`,
    resource_policy_uri: `${base}/privacy-policy`,
  };

  return NextResponse.json(metadata, {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
