import NProgress from "nprogress";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL as string;

interface CustomRequestInit extends RequestInit {
  showProgress?: boolean;
  locale?: ApiLocale;
}

export type ApiLocale = "en" | "ar";

export function withApiLocale(endpoint: string, locale?: ApiLocale): string {
  if (locale !== "ar") return endpoint;
  if (/(^|[?&])locale=/.test(endpoint)) return endpoint;

  const separator = endpoint.includes("?") ? "&" : "?";
  return `${endpoint}${separator}locale=ar`;
}

// Represents platform/system errors (e.g. Undici/Node errors)
interface SystemError {
  code?: string | number;
  errno?: string | number;
  address?: string;
  port?: string | number;
  message?: string;
}

// Error type that may include a `cause` property containing a SystemError
type ErrorWithOptionalCause = Error & { cause?: SystemError };

export async function Fetch<T>(
  endpoint: string,
  options?: CustomRequestInit,
): Promise<T> {
  const { showProgress = true, locale, ...requestOptions } = options || {};
  const url = `${BASE_URL}/${withApiLocale(endpoint, locale)}`;

  if (typeof window !== "undefined" && showProgress) {
    NProgress.start();
  }

  try {
    // console.log("Fetching URL:", url);
    const response = await fetch(url, {
      cache: "no-cache",
      headers: { "Content-Type": "application/json" },
      ...requestOptions,
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    return response.json() as Promise<T>;
  } catch (error: unknown) {
    const err = error as ErrorWithOptionalCause | SystemError | undefined;
    // const c = (err as ErrorWithOptionalCause)?.cause ?? err;
    // console.error("FETCH FAILED:", {
    //   message: (err as Error)?.message,
    //   code: (c as SystemError)?.code,
    //   errno: (c as SystemError)?.errno,
    //   address: (c as SystemError)?.address,
    //   port: (c as SystemError)?.port,
    // });
    throw err as unknown;
  } finally {
    if (typeof window !== "undefined" && showProgress) {
      NProgress.done();
    }
  }
}

export async function CachedFetch<T>(
  endpoint: string,
  revalidateSeconds: number = 7200,
  locale?: ApiLocale,
): Promise<T> {
  const url = `${BASE_URL}/${withApiLocale(endpoint, locale)}`;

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

    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }

    return (await res.json()) as T;
  } catch (error) {
    console.error(`CachedFetch error for ${url}:`, error);
    throw error;
  }
}

export async function CachedFetchOptional<T>(
  endpoint: string,
  revalidateSeconds: number = 7200,
  locale?: ApiLocale,
): Promise<T | null> {
  const url = `${BASE_URL}/${withApiLocale(endpoint, locale)}`;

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
    console.error(`CachedFetchOptional error for ${url}:`, error);
    throw error;
  }
}
