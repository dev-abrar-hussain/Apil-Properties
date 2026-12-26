import type { CityPageData } from "./cities";
import {
  type CountryBreadcrumbItem,
  type CountryFAQItem,
  type CountryInternalLinkItem,
  type CountryPageData,
  type CountrySeoBlock,
} from "./countries";
import type { CommunityDetailData } from "@/utils/communityDetailFetch";
import {
  type CommonListingContentBlock,
  getAssetUrl,
} from "@/utils/commonListingContent";
import {
  fetchCityPageStaticParams,
  resolveCityPage,
} from "@/utils/cityPageFetch";
import {
  fetchCountryPageSlugs,
  resolveCountryPage,
} from "@/utils/countryPageFetch";
import type { ApiLocale } from "@/utils/fetch";
import {
  fetchApiCategorySlugs,
  resolveApiCategory,
  type ApiCategoryItem,
} from "@/utils/categorySlugResolver";

export interface SaleCategoryDefinition {
  slug: string;
  singularName: string;
  pluralName: string;
  image?: string | null;
  imageAlt?: string | null;
}

export interface SaleCategoryPageData {
  countrySlug: string;
  citySlug?: string;
  communitySlug?: string;
  categorySlug: string;
  locationName: string;
  shortLocationName: string;
  route: string;
  category: SaleCategoryDefinition;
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
  propertiesHeading: string;
  projectsHeading: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
  internalLinks: CountryInternalLinkItem[];
}

export interface SaleCategoryPageData {
  countrySlug: string;
  citySlug?: string;
  communitySlug?: string;
  categorySlug: string;
  locationName: string;
  shortLocationName: string;
  route: string;
  category: SaleCategoryDefinition;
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
  propertiesHeading: string;
  projectsHeading: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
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


export function getSaleCategoryDefinition(category: ApiCategoryItem) {
  const slug = category.slug?.trim();
  const name = category.name?.trim();
  if (!slug || !name) return null;

  return {
    slug,
    singularName: name,
    pluralName: name,
    image: getAssetUrl(category.image) || null,
    imageAlt: category.image_alt,
  } satisfies SaleCategoryDefinition;
}

export async function resolveSaleCategoryDefinition(
  categorySlug: string,
  locale: ApiLocale = "ar",
) {
  const category = await resolveApiCategory(categorySlug, locale);
  return category ? getSaleCategoryDefinition(category) : null;
}

function buildSaleCategoryPage({
  country,
  city,
  communityData,
  category,
}: {
  country: CountryPageData;
  city?: CityPageData | null;
  communityData?: CommunityDetailData;
  category: SaleCategoryDefinition;
}): SaleCategoryPageData | null {
  if (communityData && !city) {
    return null;
  }

  const communityRoute =
    communityData && city
      ? `${city.route}/communities/${communityData.slug}`
      : null;
  const rawLocationName = communityData?.name || city?.name || country.countryName;
  const rawShortLocationName = communityData?.name || city?.name || country.shortName;
  const locationName = rawLocationName;
  const shortLocationName = rawShortLocationName;
  const parentRoute = communityRoute || city?.route || country.route;
  const saleRoute = `${parentRoute}/sale`;
  const route = `${saleRoute}/${category.slug}`;
  const title = `${category.pluralName} للبيع في ${shortLocationName}`;
  const description = `تصفح ${category.pluralName} للبيع في ${shortLocationName} مع APIL Properties. قارن القوائم الجاهزة والمشاريع ذات الصلة والمجتمعات والخيارات المناسبة للاستثمار.`;

  const breadcrumbs: CountryBreadcrumbItem[] = [
    { label: "الرئيسية", href: "/" },
    { label: country.shortName, href: country.route },
  ];

  if (city) {
    breadcrumbs.push({ label: city.name, href: city.route });
  }

  if (communityData && communityRoute && city) {
    breadcrumbs.push(
      { label: "المجتمعات", href: `${city.route}/communities` },
      { label: communityData.name, href: communityRoute },
    );
  }

  breadcrumbs.push(
    { label: `عقارات للبيع في ${shortLocationName}`, href: saleRoute },
    { label: title, href: route },
  );

  return {
    countrySlug: country.slug,
    citySlug: city?.slug,
    communitySlug: communityData?.slug,
    categorySlug: category.slug,
    locationName,
    shortLocationName,
    route,
    category,
    hero: {
      title,
      description,
      image: category.image || country.hero.image,
      imageAlt:
        category.imageAlt || `${category.pluralName} للبيع في ${shortLocationName}`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `${category.pluralName} للبيع في ${shortLocationName}, شراء ${category.singularName} في ${shortLocationName}, عقارات ${shortLocationName}`,
    },
    breadcrumbs,
    propertiesHeading: title,
    projectsHeading: `مشاريع ذات صلة لـ ${category.pluralName} في ${shortLocationName}`,
    seoBlocks: [
      {
        title: `استكشف ${category.pluralName} للبيع في ${shortLocationName}`,
        body: `يمكن أن تناسب ${category.pluralName} للبيع في ${shortLocationName} ميزانيات واحتياجات نمط حياة وأهدافا استثمارية مختلفة. تساعد APIL Properties المشترين على مقارنة القوائم المتاحة وخيارات المشاريع والمواقع والقيمة طويلة الأجل في صفحة واضحة واحدة.`,
      },
      {
        title: `اعثر على ${category.singularName} المناسبة في ${shortLocationName}`,
        body: `قالب فئة البيع هذا ديناميكي حسب نوع العقار والموقع. يدعم نفس التخطيط الفلل والشقق والتاون هاوس والبنتهاوس والقصور وأنواع العقارات المستقبلية عبر صفحات الدولة والمدينة مع الحفاظ على واجهة APIL وتسلسل SEO متسق.`,
      },
    ],
    internalLinks: [
      {
        label: `عقارات للبيع في ${shortLocationName}`,
        href: saleRoute,
        description: `اعرض كل أنواع العقارات للبيع في ${shortLocationName}.`,
      },
      {
        label: `عقارات على الخارطة في ${shortLocationName}`,
        href: `${parentRoute}/offplan`,
        description: "استكشف الإطلاقات الجديدة ومشاريع خطط الدفع.",
      },
      {
        label: `عقارات إعادة البيع في ${shortLocationName}`,
        href: `${parentRoute}/resale`,
        description: "تصفح المنازل الجاهزة وشبه الجاهزة لإعادة البيع.",
      },
    ].filter((link) => link.href !== route),
    faqs: [
      {
        id: `${country.slug}-${city?.slug || "country"}-${category.slug}-sale-faq-1`,
        question: `هل ${category.pluralName} للبيع في ${shortLocationName} مناسبة للاستثمار؟`,
        answer: `يمكن أن تكون خيارات قوية عند مراجعة الموقع والسعر والمساحة وحالة التسليم وطلب المجتمع وإمكانات الإيجار بعناية.`,
      },
      {
        id: `${country.slug}-${city?.slug || "country"}-${category.slug}-sale-faq-2`,
        question: `هل يمكن للأجانب شراء ${category.pluralName} في ${shortLocationName}؟`,
        answer:
          "يمكن للمشترين الأجانب شراء العقارات المؤهلة في مناطق التملك الحر المحددة، وفقا للقواعد المطبقة على الموقع والمشروع المختارين.",
      },
      {
        id: `${country.slug}-${city?.slug || "country"}-${category.slug}-sale-faq-3`,
        question: "هل يمكن لهذه الصفحة دعم فئات عقارية أخرى؟",
        answer:
          "نعم. يتم إنشاء الصفحة من بيانات الفئة والموقع، لذلك يمكن للفلل والشقق والتاون هاوس والبنتهاوس والقصور وأنواع العقارات المستقبلية استخدام نفس القالب.",
      },
    ],
    cta: {
      title: `تحتاج مساعدة في العثور على ${category.pluralName} في ${shortLocationName}؟`,
      description: `شارك ميزانيتك وموقعك المفضل وأهدافك العقارية. سيساعدك مستشارو APIL في اختيار ${category.pluralName} مناسبة للبيع.`,
      primaryLabel: "تحدث إلى مستشار",
      primaryHref: "/ar/uae/contact",
      secondaryLabel: "عرض كل العقارات",
      secondaryHref: "/properties",
    },
  };
}

export async function resolveSaleCategoryPage({
  countrySlug,
  citySlug,
  communityData,
  categorySlug,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  communityData?: CommunityDetailData;
  categorySlug: string;
  locale?: ApiLocale;
}): Promise<SaleCategoryPageData | null> {
  const [country, city, category] = await Promise.all([
    resolveCountryPage(countrySlug, locale),
    citySlug
      ? resolveCityPage(countrySlug, citySlug, locale)
      : Promise.resolve(null),
    resolveSaleCategoryDefinition(categorySlug, locale || "ar"),
  ]);

  if (!country || !category || (citySlug && !city)) {
    return null;
  }

  return buildSaleCategoryPage({
    country,
    city,
    communityData,
    category,
  });
}

export async function getCountrySaleCategoryStaticParams(locale: ApiLocale = "ar") {
  const [countries, categories] = await Promise.all([
    fetchCountryPageSlugs(locale),
    fetchApiCategorySlugs(locale),
  ]);
  return countries.flatMap((country) =>
    categories.map((category) => ({ country, category })),
  );
}

export async function getCitySaleCategoryStaticParams(locale: ApiLocale = "ar") {
  const [cities, categories] = await Promise.all([
    fetchCityPageStaticParams(locale),
    fetchApiCategorySlugs(locale),
  ]);
  return cities.flatMap(({ country, city }) =>
    categories.map((category) => ({
      country,
      city,
      category,
    })),
  );
}
