import NProgress from "nprogress";
import "nprogress/nprogress.css";

const BASE_URL = "https://faqsapi.apilproperties.com"; 

interface CustomRequestInit extends RequestInit {
  showProgress?: boolean;
  headers?: HeadersInit;
}

// interface Category {
//   name: string;
//   slug: string;
// }

// interface ApiResponse {
//   categories: Category[];
// }

export async function qaFetch<T>(endpoint: string, options?: CustomRequestInit): Promise<T> {
  const { showProgress = true } = options || {};
  const url = `${BASE_URL}/${endpoint}`;

  if (typeof window !== "undefined" && showProgress) {
    NProgress.start();
  }

  try {
    const response = await fetch(url, {
      cache: "no-cache",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "apil-2025-secure-key-xyz123", 
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

 
    return response.json() as Promise<T>;
  } catch (error) {
    throw error;
  } finally {

    if (typeof window !== "undefined" && showProgress) {
      NProgress.done();
    }
  }
}
