import { ApiResponse } from "@/gpt-types/apiResponse";
const BASE_URL = process.env.NEXT_PUBLIC_AI_API_URL || "https://chatapi.apilproperties.com";
export async function queryProperties(user_query: string): Promise<ApiResponse> {
  const response = await fetch(`${BASE_URL}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_query }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }

  const data: ApiResponse = await response.json();
  return data;
}
