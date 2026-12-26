import { NextResponse } from "next/server";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(
    {
      issuer: "https://www.apilproperties.com",
      authorization_endpoint: "https://www.apilproperties.com/oauth/authorize",
      token_endpoint: "https://www.apilproperties.com/oauth/token",
      jwks_uri: "https://www.apilproperties.com/.well-known/jwks.json",
      grant_types_supported: ["authorization_code", "client_credentials"],
      response_types_supported: ["code"],
    },
    { headers: { "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*" } },
  );
}
