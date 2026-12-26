import {
  cityPages,
  getCityPage,
  getCityPageStaticParams,
  type CityIntentImageCard,
} from "./cities";
import {
  getCountryPage,
  type CountryBreadcrumbItem,
  type CountryFAQItem,
  type CountrySeoBlock,
} from "./countries";
import type { CommunityDetailData } from "@/utils/communityDetailFetch";

export interface CommunityStatItem {
  value: string;
  label: string;
}

export interface CommunityDetailPageData {
  countrySlug: string;
  citySlug: string;
  communitySlug: string;
  countryName: string;
  cityName: string;
  communityName: string;
  route: string;
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  videoHref?: string;
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  stats: CommunityStatItem[];
  intents: CityIntentImageCard[];
  projectsHeading: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  canonicalUrl?: string | null;
  faqs: CountryFAQItem[];
}

const imageBaseUrl = "https://d1up4ebiscsd6l.cloudfront.net";

const communityStatPresets: Record<string, CommunityStatItem[]> = {
  "dubai-marina": [
    { value: "16K+", label: "Properties" },
    { value: "AED 1.6M", label: "Average Price" },
    { value: "6.5%", label: "Investment Yield" },
    { value: "25 mins", label: "To Downtown Dubai" },
  ],
  "palm-jumeirah": [
    { value: "8K+", label: "Properties" },
    { value: "AED 2.5M", label: "Average Price" },
    { value: "5.8%", label: "Investment Yield" },
    { value: "20 mins", label: "To Dubai Marina" },
  ],
  "business-bay": [
    { value: "7K+", label: "Properties" },
    { value: "AED 1.1M", label: "Average Price" },
    { value: "6.8%", label: "Investment Yield" },
    { value: "10 mins", label: "To Downtown Dubai" },
  ],
  jvc: [
    { value: "6K+", label: "Properties" },
    { value: "AED 650K", label: "Average Price" },
    { value: "7.2%", label: "Investment Yield" },
    { value: "18 mins", label: "To Dubai Marina" },
  ],
};

function getAssetUrl(image?: string | null) {
  if (!image) {
    return "";
  }

  if (image.startsWith("http") || image.startsWith("/")) {
    return image;
  }

  return `${imageBaseUrl}/${image}`;
}

function getCommunityHeroImage(
  communityData: CommunityDetailData,
  cityHeroImage: string,
) {
  return (
    getAssetUrl(communityData.theme_hero?.image) ||
    getAssetUrl(communityData.explore_more_property?.explore_more_property_image) ||
    cityHeroImage
  );
}

function getCommunityDescription(
  communityData: CommunityDetailData,
  cityName: string,
) {
  return (
    communityData.theme_hero?.description ||
    communityData.details ||
    communityData.explore_more_property?.explore_more_property_description ||
    `Explore ${communityData.name} in ${cityName} with APIL Properties.`
  );
}

function getCleanString(value?: unknown) {
  if (typeof value !== "string") return undefined;

  const cleanValue = value.trim();
  return cleanValue ? cleanValue : undefined;
}

function stripHtml(value?: unknown) {
  const cleanValue = getCleanString(value);

  if (!cleanValue) return undefined;

  return cleanValue
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeHtml(value?: unknown) {
  const html = getCleanString(value);

  if (!html) return undefined;

  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .trim();
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getVideoHref(communityData: CommunityDetailData) {
  const videoId = communityData.video?.video_id;

  if (!videoId) {
    return undefined;
  }

  if (videoId.startsWith("http")) {
    return videoId;
  }

  return `https://www.youtube.com/watch?v=${videoId}`;
}

function getStats(communityData: CommunityDetailData) {
  if (communityData.theme_stats?.length) {
    return communityData.theme_stats.slice(0, 4).map((stat) => ({
      value: stat.value,
      label: stat.title,
    }));
  }

  return (
    communityStatPresets[communityData.slug] || [
      { value: "1K+", label: "Properties" },
      { value: "AED 1M", label: "Average Price" },
      { value: "6%+", label: "Investment Yield" },
      { value: "Prime", label: "Location" },
    ]
  );
}

function getFaqs(communityData: CommunityDetailData): CountryFAQItem[] {
  const themeFaqs = communityData.theme_faq?.items || [];

  if (themeFaqs.length) {
    return themeFaqs.map((faq, index) => ({
      id: `${communityData.slug}-theme-faq-${index}`,
      question: faq.question,
      answer: faq.answer,
    }));
  }

  if (communityData.faq?.length) {
    return communityData.faq.map((faq, index) => ({
      id: faq.id ?? `${communityData.slug}-faq-${index}`,
      question: faq.question,
      answer: faq.answer,
    }));
  }

  return [];
}

export function getCommunityDetailStaticParams() {
  return getCityPageStaticParams().flatMap(({ country, city }) => {
    const cityPage = cityPages[country]?.[city];

    if (!cityPage) {
      return [];
    }

    return cityPage.communities.map((community) => {
      const slug = community.href.split("/").filter(Boolean).pop() || "";

      return {
        country,
        city,
        community: slug,
      };
    });
  });
}

export function buildCommunityDetailPage(
  countrySlug: string,
  citySlug: string,
  communityData: CommunityDetailData,
  resolvedPages: {
    country?: ReturnType<typeof getCountryPage>;
    city?: ReturnType<typeof getCityPage>;
  } = {},
): CommunityDetailPageData | null {
  const country = resolvedPages.country || getCountryPage(countrySlug);
  const city = resolvedPages.city || getCityPage(countrySlug, citySlug);

  if (!country || !city) {
    return null;
  }

  const route = `${city.route}/communities/${communityData.slug}`;
  const title = communityData.theme_hero?.title || communityData.name;
  const rawDescription = getCommunityDescription(communityData, city.name);
  const description =
    stripHtml(rawDescription) ||
    `Explore ${communityData.name} in ${city.name} with APIL Properties.`;
  const image = getCommunityHeroImage(communityData, city.hero.image);
  const videoHref = getVideoHref(communityData);
  const seoData = communityData.theme_seo || communityData.seo_data;
  const overviewTitle =
    getCleanString(communityData.theme_community_overview?.title) ||
    `Explore ${communityData.name} Real Estate`;
  const overviewDescriptionHtml = sanitizeHtml(
    communityData.theme_community_overview?.description,
  );
  const overviewHtml = overviewDescriptionHtml
    ? `<h2>${escapeHtml(overviewTitle)}</h2>${overviewDescriptionHtml}`
    : undefined;

  const intents: CityIntentImageCard[] = [
    {
      title: `Properties for Sale in ${communityData.name}`,
      href: `${route}/sale`,
      image,
      imageAlt: `Properties for sale in ${communityData.name}`,
      ctaLabel: "Explore Now",
    },
    {
      title: `Off-Plan in ${communityData.name}`,
      href: `${route}/offplan`,
      image,
      imageAlt: `Off-plan projects in ${communityData.name}`,
      ctaLabel: "Explore Now",
    },
    {
      title: `Resale in ${communityData.name}`,
      href: `${route}/resale`,
      image,
      imageAlt: `Resale properties in ${communityData.name}`,
      ctaLabel: "Explore Now",
    },
  ];

  return {
    countrySlug: country.slug,
    citySlug: city.slug,
    communitySlug: communityData.slug,
    countryName: country.countryName,
    cityName: city.name,
    communityName: communityData.name,
    route,
    hero: {
      title,
      description,
      image,
      imageAlt:
        communityData.theme_hero?.image_alt ||
        `${communityData.name} community in ${city.name}`,
    },
    videoHref,
    seo: {
      title: seoData?.meta_title || `${communityData.name} | ${city.name} Community Guide`,
      description:
        seoData?.meta_description ||
        `Explore ${communityData.name} properties, projects, lifestyle and investment options with APIL Properties.`,
      keywords:
        seoData?.meta_keyword ||
        `${communityData.name}, ${communityData.name} properties, ${city.name} communities`,
    },
    canonicalUrl: null,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: "Communities", href: `${city.route}/communities` },
      { label: communityData.name, href: route },
    ],
    stats: getStats(communityData),
    intents,
    projectsHeading: "Top Off-Plan Projects",
    seoBlocks: [
      {
        title: overviewTitle,
        body: description,
      },
      {
        title: `${communityData.name} Property Search Structure`,
        body: `This community page connects buyers and investors to sale listings, off-plan projects, resale homes, property types and related project discovery inside ${communityData.name}. The same reusable template supports every community slug under ${city.name}.`,
      },
    ],
    seoContentHtml: overviewHtml,
    faqs: getFaqs(communityData),
  };
}
