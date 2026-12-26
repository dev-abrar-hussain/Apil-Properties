import { NextResponse } from "next/server";

export const dynamic = "force-static";

/**
 * OAuth Authorization Server Metadata — /.well-known/oauth-authorization-server
 *
 * RFC 8414 metadata with agent_auth extension block (Auth.md spec).
 * The agent_auth block includes: skill (pointing to /auth.md), register_uri,
 * and a complete anonymous registration flow so validators detect full agent support.
 *
 * Reference: https://www.rfc-editor.org/rfc/rfc8414
 *            https://github.com/workos/auth.md
 */
export function GET() {
  const base = "https://www.apilproperties.com";

  const metadata = {
    issuer: base,
    authorization_endpoint: `${base}/oauth/authorize`,
    token_endpoint: `${base}/oauth/token`,
    jwks_uri: `${base}/.well-known/jwks.json`,
    grant_types_supported: ["authorization_code", "client_credentials"],
    token_endpoint_auth_methods_supported: ["none"],
    response_types_supported: ["code"],
    scopes_supported: ["content:read", "catalog:read"],
    service_documentation: `${base}/auth.md`,

    /**
     * agent_auth block — Auth.md extension.
     * Required fields: skill, register_uri, and at least one complete
     * registration method (anonymous or identity-assertion).
     */
    agent_auth: {
      skill: `${base}/auth.md`,
      register_uri: `${base}/uae/contact`,
      claim_uri: `${base}/uae/contact`,
      revocation_uri: `${base}/uae/contact`,

      // Anonymous registration method — agent contacts us, we issue credentials
      identity_types_supported: ["anonymous"],
      anonymous: {
        credential_types_supported: ["bearer-token"],
        claim_uri: `${base}/uae/contact`,
      },

      // Scopes the issued bearer token grants access to
      scopes_supported: ["content:read", "catalog:read"],

      note: "APIL Properties issues API credentials after a brief registration step. Contact info@apilproperties.com or visit the register_uri to apply. We will reply with a Bearer token.",
    },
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
