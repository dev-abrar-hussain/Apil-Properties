import type { CountryPageData } from "@/data/countries";
import type { SalePageData } from "@/data/salePages";
import { getCountrySalePage } from "@/data/salePages";
import {
  applyCommonListingContent,
  fetchCommonListingContent,
} from "@/utils/commonListingContent";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import {
  resolveCountryIdFromSlug,
} from "@/utils/relatedListings";
import type { ApiLocale } from "@/utils/fetch";

export interface ApiBackedSalePageData extends SalePageData {
  countryId?: number;
  seoContentHtml?: string;
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
}

export type ApiBackedResaleCountryPageData = CountryPageData;

function buildCountrySalePage(
  country: CountryPageData,
  locale?: ApiLocale,
): SalePageData {
  const route = `${country.route}/sale`;
  const isArabic = locale === "ar";
  const locationItems = country.cities.map((city) => ({
    ...city,
    href: `${city.href}/sale`,
  }));

  return {
    slug: country.slug,
    countrySlug: country.slug,
    countryId: country.countryId,
    scope: "country",
    locationName: country.countryName,
    shortLocationName: country.shortName,
    route,
    hero: {
      title: isArabic
        ? `عقارات للبيع في ${country.shortName}`
        : `Properties for Sale in ${country.shortName}`,
      description: isArabic
        ? ""
        : `Browse properties for sale in ${country.shortName} with APIL Properties. Compare locations, property types, projects and resale opportunities.`,
      image: country.hero.image,
      imageAlt: country.hero.imageAlt,
    },
    seo: {
      title: isArabic
        ? `عقارات للبيع في ${country.shortName} | APIL Properties`
        : `Properties for Sale in ${country.shortName} | APIL Properties`,
      description: isArabic
        ? ""
        : `Explore properties for sale in ${country.shortName}, including apartments, villas, off-plan projects and resale homes.`,
      keywords: isArabic
        ? `عقارات للبيع في ${country.shortName}`
        : `properties for sale in ${country.shortName}, buy property ${country.shortName}, ${country.shortName} real estate`,
    },
    breadcrumbs: [
      ...country.breadcrumbs,
      {
        label: isArabic
          ? `عقارات للبيع في ${country.shortName}`
          : `Properties for Sale in ${country.shortName}`,
        href: route,
      },
    ],
    locationSection: {
      title: isArabic ? "استكشف العقارات حسب الموقع" : "Explore Properties by Location",
      actionLabel: isArabic ? "عرض جميع المواقع" : "View all locations",
      actionHref: country.route,
      items: locationItems,
    },
    offPlanProjectsEndpoint: `projects?filter[country_slug]=${country.slug}&per_page=4`,
    resalePropertiesEndpoint: `properties?filter[country_slug]=${country.slug}&filter[property_type_id]=5&per_page=3`,
    seoBlocks: isArabic ? [] : [
      {
        title: `Find Properties for Sale in ${country.shortName}`,
        body: `Explore sale opportunities across ${country.shortName}, including ready homes, resale listings and off-plan projects where available.`,
      },
    ],
    internalLinks: [
      {
        label: isArabic
          ? `عقارات على الخارطة في ${country.shortName}`
          : `Off-Plan Properties in ${country.shortName}`,
        href: `${country.route}/offplan`,
      },
      {
        label: isArabic
          ? `عقارات إعادة البيع في ${country.shortName}`
          : `Resale Properties in ${country.shortName}`,
        href: `${country.route}/resale`,
      },
    ],
    faqs: [],
    cta: {
      title: isArabic
        ? `هل تحتاج إلى مساعدة لشراء عقار في ${country.shortName}؟`
        : `Need help buying property in ${country.shortName}?`,
      description: isArabic
        ? ""
        : `Share your budget and investment goal. APIL advisors will help shortlist suitable options in ${country.shortName}.`,
      primaryLabel: isArabic ? "تحدث إلى مستشار" : "Talk to an Advisor",
      primaryHref: `${country.route}/contact`,
      secondaryLabel: isArabic ? "عرض جميع العقارات" : "View All Properties",
      secondaryHref: "/properties",
    },
  };
}

export async function fetchCountrySaleApiPage(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const staticPage =
    locale === "ar" ? null : getCountrySalePage(countrySlug);
  const country = staticPage ? null : await resolveCountryPage(countrySlug, locale);
  const page = staticPage || (country ? buildCountrySalePage(country, locale) : null);

  if (!page) return null;

  const content = await fetchCommonListingContent({
    countrySlug: page.countrySlug,
    transactionType: "sale",
    locale,
  });

  return {
    ...applyCommonListingContent(page, content),
    countryId: await resolveCountryIdFromSlug(page.countrySlug, locale),
  } as ApiBackedSalePageData;
}

export async function fetchCountryResaleApiPage(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const country = await resolveCountryPage(countrySlug, locale);

  if (!country) return null;

  const content = await fetchCommonListingContent({
    countrySlug: country.slug,
    transactionType: "resale",
    locale,
  });

  const appliedResale = applyCommonListingContent(country.resale, content);

  return {
    ...country,
    countryId: await resolveCountryIdFromSlug(country.slug, locale),
    resale: appliedResale,
    recommended_searches: appliedResale.recommended_searches,
  };
}
