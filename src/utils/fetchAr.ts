import NProgress from "nprogress";
// import "nprogress/nprogress.css";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL as string;

interface CustomRequestInit extends RequestInit {
  showProgress?: boolean;
}

export async function FetchAr<T>(
  endpoint: string,
  options?: CustomRequestInit
): Promise<T> {
  const { showProgress = true } = options || {};
  const separator = endpoint.includes('?') ? '&' : '?';
  const url = `${BASE_URL}/${endpoint}${separator}locale=ar`;

  if (typeof window !== "undefined" && showProgress) {
    NProgress.start();
  }

  try {
    const response = await fetch(url, {
      cache: "no-cache",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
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

export async function CachedFetchAr<T>(
  endpoint: string,
  revalidateSeconds: number = 0,//7200
): Promise<T> {
  const separator = endpoint.includes('?') ? '&' : '?';
  const url = `${BASE_URL}/${endpoint}${separator}locale=ar`;

  const res = await fetch(url, {
    cache: revalidateSeconds === 0 ? "no-store" : "force-cache",
    ...(revalidateSeconds === 0
      ? {}
      : { next: { revalidate: revalidateSeconds } }),
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`);
  }

  return (await res.json()) as T;
}

export async function CachedFetchArOptional<T>(
  endpoint: string,
  revalidateSeconds: number = 7200
): Promise<T | null> {
  const separator = endpoint.includes('?') ? '&' : '?';
  const url = `${BASE_URL}/${endpoint}${separator}locale=ar`;

  try {
    const res = await fetch(url, {
      cache: revalidateSeconds === 0 ? "no-store" : "force-cache",
      ...(revalidateSeconds === 0
        ? {}
        : { next: { revalidate: revalidateSeconds } }),
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    if (res.status === 404) {
      return null;
    }

    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }

    return (await res.json()) as T;
  } catch (error) {
    console.error(`CachedFetchArOptional error for ${url}:`, error);
    throw error;
  }
}
