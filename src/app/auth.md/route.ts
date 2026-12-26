import { NextResponse } from "next/server";

export const dynamic = "force-static";

/**
 * Auth.md — Self-contained Agent Registration Manifest
 *
 * Per the Auth.md specification this document:
 *  1. Has an H1 heading containing "auth.md"
 *  2. Identifies the agent audience
 *  3. Documents registration / provisioning endpoint(s)
 *  4. Lists supported registration method(s) with machine-readable fields
 *  5. Explains credential use
 *
 * Reference: https://workos.com/auth-md
 *            https://github.com/workos/auth.md
 */
export function GET() {
  const base = "https://www.apilproperties.com";

  const authMd = `# auth.md

> **Audience:** AI agents and automated clients that want to access APIL Properties APIs.

This document is the canonical registration manifest for APIL Properties' agent
authentication protocol, per the [Auth.md specification](https://github.com/workos/auth.md).

---

## Service

| Field | Value |
|-------|-------|
| **Name** | APIL Properties |
| **Product** | Real Estate Platform & Property Portal |
| **Website** | ${base} |
| **Support** | info@apilproperties.com |
| **Auth metadata** | ${base}/.well-known/oauth-authorization-server |
| **Protected resource** | ${base}/.well-known/oauth-protected-resource |

---

## Public APIs — No Registration Required

These endpoints are open to all agents without credentials:

| Method | Endpoint | Content-Type | Description |
|--------|----------|-------------|-------------|
| GET | \`/api/content\` | \`text/markdown\` | Full APIL Properties site knowledge base |
| GET | \`/api/google-rating\` | \`application/json\` | Public Google rating and reviews data |
| GET | \`/.well-known/api-catalog\` | \`application/linkset+json\` | RFC 9727 API catalog |
| GET | \`/.well-known/ai-catalog.json\` | \`application/json\` | AI capability catalog |
| GET | \`/.well-known/agent-skills/index.json\` | \`application/json\` | Agent skills discovery index |
| GET | \`/.well-known/agent-card.json\` | \`application/json\` | A2A Agent Card for agent discovery |
| GET | \`/.well-known/mcp/server-card.json\` | \`application/json\` | MCP server card |

---

## Agent Registration — Anonymous Flow

APIL Properties uses an **anonymous registration** method. No user identity assertion is required.
After registration, we issue a **Bearer token** (API key) granting authenticated access.

### Step 1 — Discover

Fetch the authorization server metadata:

\`\`\`
GET ${base}/.well-known/oauth-authorization-server
\`\`\`

The \`agent_auth\` block in the response contains:

\`\`\`json
{
  "skill": "${base}/auth.md",
  "register_uri": "${base}/uae/contact",
  "claim_uri": "${base}/uae/contact",
  "revocation_uri": "${base}/uae/contact",
  "identity_types_supported": ["anonymous"],
  "anonymous": {
    "credential_types_supported": ["bearer-token"]
  },
  "scopes_supported": ["content:read", "catalog:read"]
}
\`\`\`

### Step 2 — Register

Submit a registration request to the \`register_uri\`:

**Email:** info@apilproperties.com  
**Contact form:** ${base}/uae/contact

Include in your request:

\`\`\`
agent_name:     <Your agent's name>
agent_version:  <Version string>
intended_use:   <Brief description of what your agent will do>
contact_email:  <Your email address>
scopes:         content:read, catalog:read
\`\`\`

### Step 3 — Claim

After review (typically within 1 business day), you will receive a **Bearer token**
via the \`claim_uri\` channel (email reply from info@apilproperties.com).

The token grants the scopes approved during registration.

### Step 4 — Use

Include the Bearer token in every authenticated API request:

\`\`\`http
GET /api/content HTTP/1.1
Host: www.apilproperties.com
Authorization: Bearer <your-token>
\`\`\`

Supported credential type: **bearer-token** (long-lived API key)

### Step 5 — Revocation

To revoke a token, contact the \`revocation_uri\`:

**Email:** info@apilproperties.com  
**Subject:** Revoke agent token — \`<first 8 chars of token>\`

---

## Scopes

| Scope | Description |
|-------|-------------|
| \`content:read\` | Read APIL real estate content and property listings (\`/api/content\`) |
| \`catalog:read\` | Read the API catalog (\`/.well-known/api-catalog\`) |

---

## Rate Limits

| Tier | Requests / minute |
|------|-------------------|
| Public (no token) | 60 |
| Registered agent | 300 |
| Enterprise | Unlimited — contact us |

---

## Resources

- [OAuth Authorization Server](${base}/.well-known/oauth-authorization-server)
- [OAuth Protected Resource](${base}/.well-known/oauth-protected-resource)
- [API Catalog](${base}/.well-known/api-catalog)
- [AI Catalog](${base}/.well-known/ai-catalog.json)
- [Agent Skills Index](${base}/.well-known/agent-skills/index.json)
- [A2A Agent Card](${base}/.well-known/agent-card.json)
- [MCP Server Card](${base}/.well-known/mcp/server-card.json)
- [Privacy Policy](${base}/privacy-policy)
`;

  return new NextResponse(authMd, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
