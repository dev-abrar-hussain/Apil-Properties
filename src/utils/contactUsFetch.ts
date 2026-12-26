import type { IContactUs, IContactUsResponse } from "@/types/contactUs";
import { type ApiLocale, withApiLocale } from "@/utils/fetch";
import type { NavigationMarketLink } from "@/utils/navigationMenuFetch";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://admin.apilproperties.com/api";

export type ContactUsMap = Record<string, IContactUs>;

async function silentFetchContactUs(
  endpoint: string,
  revalidateSeconds: number = 3600,
  locale?: ApiLocale,
): Promise<IContactUsResponse | null> {
  const url = `${BASE_URL}/${withApiLocale(endpoint, locale)}`;

  try {
    const res = await fetch(url, {
      cache: revalidateSeconds === 0 ? "no-store" : "force-cache",
      ...(revalidateSeconds === 0
        ? {}
        : { next: { revalidate: revalidateSeconds } }),
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as IContactUsResponse;
  } catch {
    return null;
  }
}

export async function fetchContactUsMap(
  markets: NavigationMarketLink[],
  locale?: ApiLocale,
): Promise<ContactUsMap> {
  const contactMap: ContactUsMap = {};
  const countrySlugs = Array.from(
    new Set(["uae", ...markets.map((market) => market.slug).filter(Boolean)]),
  );

  const results = await Promise.all(
    countrySlugs.map(async (countrySlug) => {
      const res = await silentFetchContactUs(
        `contact-us?filter[country_slug]=${countrySlug}`,
        3600,
        locale,
      );
      const contact = res?.data?.[0];
      return { countrySlug, contact };
    }),
  );

  results.forEach(({ countrySlug, contact }) => {
    if (contact) {
      contactMap[countrySlug] = contact;
    }
  });

  // Default fallback if a country doesn't have custom contact us data in DB
  if (contactMap.uae) {
    contactMap.default = contactMap.uae;
  } else {
    const res = await silentFetchContactUs("contact-us", 3600, locale);
    if (res?.data?.[0]) {
      contactMap.default = res.data[0];
      if (!contactMap.uae) contactMap.uae = res.data[0];
    }
  }

  return contactMap;
}
