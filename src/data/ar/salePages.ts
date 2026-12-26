import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountryImageCard,
  CountryInternalLinkItem,
  CountryPageData,
  CountrySeoBlock,
} from "./countries";
import type { CityPageData } from "./cities";
import { getCityPage } from "./cities";
import { buildCommunityDetailPage } from "./communityDetails";
import { getCountryPage } from "./countries";
import type { CommunityDetailData } from "@/utils/communityDetailFetch";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import {
  fetchCityPageStaticParams,
  resolveCityPage,
} from "@/utils/cityPageFetch";
import {
  fetchCountryPageSlugs,
  resolveCountryPage,
} from "@/utils/countryPageFetch";
import type { ApiLocale } from "@/utils/fetch";

export type SalePageScope = "country" | "city" | "community" | "propertyType";

export interface SalePageData {
  slug: string;
  countrySlug: string;
  countryId?: number;
  citySlug?: string;
  communitySlug?: string;
  scope: SalePageScope;
  locationName: string;
  shortLocationName: string;
  route: string;
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  locationSection: {
    title: string;
    actionLabel: string;
    actionHref: string;
    items: CountryImageCard[];
  };
  offPlanProjectsEndpoint: string;
  resalePropertiesEndpoint: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  apiContentBacked?: boolean;
  recommended_searches?: boolean;
  canonicalUrl?: string | null;
  internalLinks: CountryInternalLinkItem[];
  faqs: CountryFAQItem[];
  cta: {
    title: string;
    description: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
}

export const salePages: Record<string, SalePageData> = {
  uae: {
    slug: "uae",
    countrySlug: "uae",
    scope: "country",
    locationName: "الإمارات العربية المتحدة",
    shortLocationName: "الإمارات",
    route: "/uae/sale",
    hero: {
      title: "عقارات للبيع في الإمارات",
      description:
        "استكشف العقارات للبيع في الإمارات واعثر على منزلك أو فرصتك الاستثمارية المناسبة.",
      image:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
      imageAlt: "أفق دبي والواجهة البحرية التي تمثل عقارات للبيع في الإمارات",
    },
    seo: {
      title: "عقارات للبيع في الإمارات | شقق وفلل وتاون هاوس",
      description:
        "تصفح عقارات للبيع في الإمارات مع APIL Properties. استكشف الإمارات وأنواع العقارات ومشاريع على الخارطة ومنازل إعادة البيع والأسئلة الشائعة والمحتوى المناسب للاستثمار.",
      keywords:
        "عقارات للبيع في الإمارات, شراء عقار في الإمارات, شقق للبيع في الإمارات, فلل للبيع في الإمارات, عقارات الإمارات",
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: "الإمارات", href: "/uae" },
      { label: "عقارات للبيع في الإمارات", href: "/uae/sale" },
    ],
    locationSection: {
      title: "استكشف العقارات حسب الإمارة",
      actionLabel: "عرض كل الإمارات",
      actionHref: "/uae",
      items: [
        {
          title: "Dubai",
          href: "/uae/dubai/sale",
          image: "/assets/images/Downtown.png",
          imageAlt: "Dubai skyline",
          meta: "160K+ عقار",
        },
        {
          title: "Abu Dhabi",
          href: "/uae/abu-dhabi/sale",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "Abu Dhabi skyline",
          meta: "20K+ عقار",
        },
        {
          title: "Sharjah",
          href: "/uae/sharjah/sale",
          image: "/assets/images/community-project.png",
          imageAlt: "Sharjah skyline",
          meta: "8K+ عقار",
        },
        {
          title: "Ras Al Khaimah",
          href: "/uae/ras-al-khaimah/sale",
          image: "/assets/images/palmjumeirah.png",
          imageAlt: "Ras Al Khaimah waterfront",
          meta: "3K+ عقار",
        },
        {
          title: "Ajman",
          href: "/uae/ajman/sale",
          image: "/assets/images/Dubai Marina.png",
          imageAlt: "Ajman skyline",
          meta: "2K+ عقار",
        },
      ],
    },
    offPlanProjectsEndpoint: "projects?per_page=4",
    resalePropertiesEndpoint:
      "properties?per_page=3&filter[property_type_id]=5",
    seoBlocks: [
      {
        title: "اعثر على عقارات للبيع في الإمارات",
        body: "يشمل سوق العقارات في الإمارات منازل جاهزة وقوائم إعادة البيع ومجتمعات على الخارطة ومشاريع موجهة للاستثمار عبر دبي وأبوظبي والشارقة ورأس الخيمة وإمارات أخرى. تساعد هذه الصفحة المشترين على الانتقال من بحث الدولة إلى الإمارات وأنواع العقارات والفرص المتاحة.",
      },
      {
        title: "قارن خيارات البيع حسب الموقع ونوع العقار",
        body: "استخدم صفحة البيع هذه كنقطة دخول منظمة للشقق والفلل والتاون هاوس والبنتهاوس والقصور. يمكن لنفس القالب دعم صفحات بيع مستقبلية للدول والمدن وأنواع العقارات عبر تغيير مصدر البيانات مع الحفاظ على اتساق واجهة APIL.",
      },
    ],
    internalLinks: [
      {
        label: "عقارات للبيع في دبي",
        href: "/uae/dubai/sale",
        description: "استكشف قوائم البيع في دبي والمجتمعات الاستثمارية.",
      },
      {
        label: "عقارات للبيع في أبوظبي",
        href: "/uae/abu-dhabi/sale",
        description: "اعرض المنازل الجاهزة وعلى الخارطة في أبوظبي.",
      },
      {
        label: "عقارات على الخارطة في الإمارات",
        href: "/uae/offplan",
        description: "اكتشف الإطلاقات الجديدة ومشاريع خطط الدفع.",
      },
      {
        label: "عقارات إعادة البيع في الإمارات",
        href: "/uae/resale",
        description: "اعثر على منازل جاهزة وشبه جاهزة مدرجة لإعادة البيع.",
      },
    ],
    faqs: [
      {
        id: "uae-sale-faq-1",
        question: "هل يمكن للأجانب شراء عقارات للبيع في الإمارات؟",
        answer:
          "نعم. يمكن للمشترين الأجانب شراء العقارات في مناطق التملك الحر المحددة عبر عدة إمارات، وفقا لقواعد الموقع والمشروع المختارين.",
      },
      {
        id: "uae-sale-faq-2",
        question: "ما أفضل إمارة لشراء عقار في الإمارات؟",
        answer:
          "دبي هي السوق الأكثر نشاطا، بينما يمكن أن تناسب أبوظبي والشارقة ورأس الخيمة وعجمان ميزانيات وأنماط حياة وأهدافا استثمارية مختلفة.",
      },
      {
        id: "uae-sale-faq-3",
        question: "هل يمكن لقالب البيع هذا دعم صفحات المدن وأنواع العقارات؟",
        answer:
          "نعم. قالب البيع يعتمد على البيانات، لذلك يمكن لنفس التخطيط دعم صفحات الدول وصفحات المدن مثل دبي وصفحات أنواع العقارات مثل الشقق أو الفلل للبيع.",
      },
    ],
    cta: {
      title: "تحتاج مساعدة في شراء عقار في الإمارات؟",
      description:
        "شارك ميزانيتك والإمارة المفضلة ونوع العقار. سيساعدك مستشارو APIL في اختيار خيارات بيع تناسب أهدافك.",
      primaryLabel: "تحدث إلى مستشار",
      primaryHref: "/ar/uae/contact",
      secondaryLabel: "عرض كل العقارات",
      secondaryHref: "/properties",
    },
  },
};

export function getCountrySalePage(countrySlug: string) {
  return salePages[countrySlug.toLowerCase()];
}

export function getCountrySalePageSlugs() {
  return fetchCountryPageSlugs("ar");
}

function buildCitySalePage(
  country: CountryPageData,
  city: CityPageData,
): SalePageData {
  const route = `${city.route}/sale`;
  const title = `عقارات للبيع في ${city.name}`;
  const description = `تصفح عقارات للبيع في ${city.name} مع APIL Properties. قارن المجتمعات وأنواع العقارات ومشاريع على الخارطة ومنازل إعادة البيع.`;
  return {
    slug: city.slug,
    countrySlug: country.slug,
    countryId: country.countryId,
    citySlug: city.slug,
    scope: "city" as const,
    locationName: city.name,
    shortLocationName: city.name,
    route,
    hero: {
      title,
      description,
      image: city.hero.image,
      imageAlt: `${title} مع APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `عقارات للبيع في ${city.name}, شراء عقار في ${city.name}, شقق للبيع في ${city.name}, فلل للبيع في ${city.name}`,
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: title, href: route },
    ],
    locationSection: {
      title: `استكشف العقارات حسب المجتمع`,
      actionLabel: "عرض كل المجتمعات",
      actionHref: `${city.route}/communities`,
      items: city.communities,
    },
    offPlanProjectsEndpoint: "projects?per_page=4",
    resalePropertiesEndpoint:
      "properties?per_page=3&filter[property_type_id]=5",
    seoBlocks: [
      {
        title: `اعثر على عقارات للبيع في ${city.name}`,
        body: `تقدم ${city.name} مزيجا من المنازل الجاهزة وقوائم إعادة البيع ومشاريع على الخارطة وفرصا مرتبطة بالمجتمعات. تساعد هذه الصفحة المشترين على مقارنة أنواع العقارات والمجتمعات والخيارات المتاحة من صفحة مدينة جاهزة لمحركات البحث.`,
      },
      {
        title: `قارن خيارات البيع في ${city.name}`,
        body: `يعتمد قالب بيع المدينة على بيانات قابلة لإعادة الاستخدام وأقسام APIL UI. يمكن للمدن الأخرى استخدام نفس بنية الصفحة عبر تغيير بيانات المدينة وفلاتر API دون تكرار كود التخطيط.`,
      },
    ],
    internalLinks: [],
    faqs: [
      {
        id: `${city.slug}-sale-faq-1`,
        question: `هل يمكن للأجانب شراء عقار للبيع في ${city.name}؟`,
        answer:
          "يمكن للمشترين الأجانب شراء العقارات المؤهلة في مناطق التملك الحر المحددة، وفقا للقواعد المطبقة على المجتمع والمشروع المختارين.",
      },
      {
        id: `${city.slug}-sale-faq-2`,
        question: `ما أنواع العقارات المتاحة للبيع في ${city.name}؟`,
        answer:
          "يمكن للمشترين مقارنة الشقق والفلل والتاون هاوس والبنتهاوس والقصور وأنواع العقارات الأخرى المتاحة حسب المجتمع والميزانية.",
      },
      {
        id: `${city.slug}-sale-faq-3`,
        question: "هل يمكن لصفحة البيع هذه دعم مدن أخرى؟",
        answer:
          "نعم. يتم إنشاء الصفحة من بيانات المدينة والمكونات المشتركة، لذلك يمكن لأبوظبي والشارقة ومدن أخرى استخدام نفس التصميم مع محتوى مختلف.",
      },
    ],
    cta: {
      title: `تحتاج مساعدة في شراء عقار في ${city.name}؟`,
      description: `شارك ميزانيتك والمجتمع المفضل. سيساعدك مستشارو APIL في اختيار خيارات البيع في ${city.name}.`,
      primaryLabel: "تحدث إلى مستشار",
      primaryHref: "/ar/uae/contact",
      secondaryLabel: "عرض كل العقارات",
      secondaryHref: "/properties",
    },
  } satisfies SalePageData;
}

export function getCitySalePage(countrySlug: string, citySlug: string) {
  const country = getCountryPage(countrySlug);
  const city = getCityPage(countrySlug, citySlug);

  if (!country || !city) {
    return null;
  }

  return buildCitySalePage(country, city);
}

export async function resolveCitySalePage(
  countrySlug: string,
  citySlug: string,
  locale?: ApiLocale,
) {
  const normalizedCountrySlug = countrySlug.trim().toLowerCase();
  const normalizedCitySlug = citySlug.trim().toLowerCase();
  const staticPage =
    locale === "ar"
      ? null
      : getCitySalePage(normalizedCountrySlug, normalizedCitySlug);

  if (staticPage) {
    return staticPage;
  }

  const [country, city] = await Promise.all([
    resolveCountryPage(normalizedCountrySlug, locale),
    resolveCityPage(normalizedCountrySlug, normalizedCitySlug, locale),
  ]);

  if (
    !country ||
    !city ||
    city.countrySlug.toLowerCase() !== country.slug.toLowerCase()
  ) {
    return null;
  }

  return buildCitySalePage(country, city);
}

export function getCitySalePageStaticParams() {
  return fetchCityPageStaticParams("ar");
}

export function getCommunitySalePage(
  countrySlug: string,
  citySlug: string,
  communityData: CommunityDetailData,
  resolvedPages: {
    country?: ReturnType<typeof getCountryPage>;
    city?: ReturnType<typeof getCityPage>;
  } = {},
) {
  const country = resolvedPages.country || getCountryPage(countrySlug);
  const city = resolvedPages.city || getCityPage(countrySlug, citySlug);
  const communityPage = buildCommunityDetailPage(
    countrySlug,
    citySlug,
    communityData,
    { country, city },
  );

  if (!country || !city || !communityPage) {
    return null;
  }

  const route = `${communityPage.route}/sale`;
  const title = `عقارات للبيع في ${communityData.name}`;
  const description = `تصفح عقارات للبيع في ${communityData.name} مع APIL Properties. قارن أنواع العقارات ومشاريع على الخارطة ومنازل إعادة البيع في هذا المجتمع.`;
  const nearbyCommunities = city.communities.filter(
    (community) => !community.href.endsWith(`/${communityData.slug}`),
  );

  return {
    slug: communityData.slug,
    countrySlug: country.slug,
    citySlug: city.slug,
    communitySlug: communityData.slug,
    scope: "community" as const,
    locationName: communityData.name,
    shortLocationName: communityData.name,
    route,
    hero: {
      title,
      description,
      image: communityPage.hero.image,
      imageAlt: `${title} مع APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `عقارات للبيع في ${communityData.name}, شراء عقار في ${communityData.name}, شقق للبيع في ${communityData.name}, فلل للبيع في ${communityData.name}`,
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: "المجتمعات", href: `${city.route}/communities` },
      { label: communityData.name, href: communityPage.route },
      { label: title, href: route },
    ],
    locationSection: {
      title: `استكشف المجتمعات القريبة`,
      actionLabel: "عرض كل المجتمعات",
      actionHref: `${city.route}/communities`,
      items: nearbyCommunities,
    },
    offPlanProjectsEndpoint: `projects?per_page=4&filter[community_area_name]=${encodeURIComponent(communityData.name)}`,
    resalePropertiesEndpoint:
      "properties?per_page=3&filter[property_type_id]=5&filter[community_area_id]={communityId}",
    seoBlocks: [
      {
        title: `اعثر على عقارات للبيع في ${communityData.name}`,
        body: `يوفر ${communityData.name} منازل جاهزة وقوائم إعادة بيع وفرصا على الخارطة داخل ${city.name}. تساعد هذه الصفحة المشترين على مقارنة أنواع العقارات وفرص APIL المتاحة من مركز بيع على مستوى المجتمع.`,
      },
      {
        title: `قارن خيارات البيع في ${communityData.name}`,
        body: "تستخدم صفحة بيع المجتمع نفس قالب APIL القابل لإعادة الاستخدام مثل صفحات الدولة والمدينة، مع فلاتر API وروابط تنقل وأسئلة شائعة ومحتوى SEO خاص بالمجتمع.",
      },
    ],
    internalLinks: [],
    faqs: [
      {
        id: `${communityData.slug}-sale-faq-1`,
        question: `هل يمكن للأجانب شراء عقار للبيع في ${communityData.name}؟`,
        answer:
          "يمكن للمشترين الأجانب شراء العقارات المؤهلة في مناطق التملك الحر المحددة، وفقا لقواعد المجتمع والمشروع المختارين.",
      },
      {
        id: `${communityData.slug}-sale-faq-2`,
        question: `ما أنواع العقارات المتاحة للبيع في ${communityData.name}؟`,
        answer:
          "يمكن للمشترين مقارنة الشقق والفلل والتاون هاوس والبنتهاوس وأنواع العقارات الأخرى المتاحة حسب المخزون الحالي.",
      },
      {
        id: `${communityData.slug}-sale-faq-3`,
        question: "هل يمكن لصفحة البيع هذه دعم مجتمعات أخرى؟",
        answer:
          "نعم. يتم إنشاء الصفحة من بيانات المجتمع والمكونات المشتركة، لذلك يمكن لمسارات المجتمعات الأخرى استخدام نفس التخطيط مع محتوى مختلف.",
      },
    ],
    cta: {
      title: `تحتاج مساعدة في شراء عقار في ${communityData.name}؟`,
      description: `شارك ميزانيتك ونوع العقار المفضل. سيساعدك مستشارو APIL في اختيار خيارات البيع في ${communityData.name}.`,
      primaryLabel: "تحدث إلى مستشار",
      primaryHref: "/ar/uae/contact",
      secondaryLabel: "عرض كل العقارات",
      secondaryHref: "/properties",
    },
  } satisfies SalePageData;
}
