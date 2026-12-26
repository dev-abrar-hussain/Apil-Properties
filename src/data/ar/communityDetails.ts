import {
  getCityPage,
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
    getAssetUrl(
      communityData.explore_more_property?.explore_more_property_image,
    ) ||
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
    `استكشف ${communityData.name} في ${cityName} مع APIL Properties.`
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

  return [];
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
  return [];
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
    `استكشف ${communityData.name} في ${city.name} مع APIL Properties.`;
  const image = getCommunityHeroImage(communityData, city.hero.image);
  const videoHref = getVideoHref(communityData);
  const seoData = communityData.theme_seo || communityData.seo_data;
  const overviewTitle =
    getCleanString(communityData.theme_community_overview?.title) ||
    `استكشف عقارات ${communityData.name}`;
  const overviewDescriptionHtml = sanitizeHtml(
    communityData.theme_community_overview?.description,
  );
  const overviewHtml = overviewDescriptionHtml
    ? `<h2>${escapeHtml(overviewTitle)}</h2>${overviewDescriptionHtml}`
    : undefined;

  const intents: CityIntentImageCard[] = [
    {
      title: `عقارات للبيع في ${communityData.name}`,
      href: `${route}/sale`,
      image,
      imageAlt: `عقارات للبيع في ${communityData.name}`,
      ctaLabel: "استكشف الآن",
    },
    {
      title: `عقارات على الخارطة في ${communityData.name}`,
      href: `${route}/offplan`,
      image,
      imageAlt: `مشاريع على الخارطة في ${communityData.name}`,
      ctaLabel: "استكشف الآن",
    },
    {
      title: `عقارات إعادة البيع في ${communityData.name}`,
      href: `${route}/resale`,
      image,
      imageAlt: `عقارات إعادة البيع في ${communityData.name}`,
      ctaLabel: "استكشف الآن",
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
        `مجتمع ${communityData.name} في ${city.name}`,
    },
    videoHref,
    seo: {
      title:
        seoData?.meta_title ||
        `${communityData.name} | دليل مجتمعات ${city.name}`,
      description:
        seoData?.meta_description ||
        `استكشف عقارات ومشاريع ونمط حياة وخيارات الاستثمار في ${communityData.name} مع APIL Properties.`,
      keywords:
        seoData?.meta_keyword ||
        `${communityData.name}, عقارات ${communityData.name}, مجتمعات ${city.name}`,
    },
    canonicalUrl: null,
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: "المجتمعات", href: `${city.route}/communities` },
      { label: communityData.name, href: route },
    ],
    stats: getStats(communityData),
    intents,
    projectsHeading: "أفضل المشاريع على الخارطة",
    seoBlocks: [
      {
        title: overviewTitle,
        body: description,
      },
      {
        title: `هيكلة البحث عن العقارات في ${communityData.name}`,
        body: `تربط صفحة المجتمع هذه المشترين والمستثمرين بقوائم البيع والمشاريع على الخارطة ومنازل إعادة البيع وأنواع العقارات واكتشاف المشاريع ذات الصلة داخل ${communityData.name}. ويدعم القالب القابل لإعادة الاستخدام نفسه كل رابط مجتمع ضمن ${city.name}.`,
      },
    ],
    seoContentHtml: overviewHtml,
    faqs: getFaqs(communityData),
  };
}
