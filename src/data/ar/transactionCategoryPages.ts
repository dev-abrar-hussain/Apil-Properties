import type { CityPageData } from "./cities";
import {
  type CountryBreadcrumbItem,
  type CountryFAQItem,
  type CountryInternalLinkItem,
  type CountryPageData,
  type CountrySeoBlock,
} from "./countries";
import {
  resolveSaleCategoryDefinition,
  type SaleCategoryDefinition,
} from "./saleCategoryPages";
import type { CommunityDetailData } from "@/utils/communityDetailFetch";
import {
  fetchCityPageStaticParams,
  resolveCityPage,
} from "@/utils/cityPageFetch";
import {
  fetchCountryPageSlugs,
  resolveCountryPage,
} from "@/utils/countryPageFetch";
import type { ApiLocale } from "@/utils/fetch";
import { fetchApiCategorySlugs } from "@/utils/categorySlugResolver";

export type TransactionCategoryType = "offplan" | "resale";
export type TransactionLocationLevel = "country" | "city" | "community";

export interface TransactionCategoryPageData {
  countrySlug: string;
  citySlug?: string;
  communitySlug?: string;
  categorySlug: string;
  transactionType: TransactionCategoryType;
  locationLevel: TransactionLocationLevel;
  locationName: string;
  shortLocationName: string;
  route: string;
  category: SaleCategoryDefinition;
  templateKey: string;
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

const transactionCopy = {
  offplan: {
    label: "على الخارطة",
    parentTitle: "عقارات على الخارطة",
    routeSegment: "offplan",
    keyword: "على الخارطة",
    intro:
      "قارن الإطلاقات الجديدة وخطط الدفع ومواعيد التسليم والفرص المدعومة من المطورين",
    propertyContext: "الإطلاقات الجديدة وخطط الدفع",
    ctaVerb: "اختيار",
  },
  resale: {
    label: "إعادة البيع",
    parentTitle: "عقارات إعادة البيع",
    routeSegment: "resale",
    keyword: "إعادة البيع",
    intro:
      "قارن القوائم الجاهزة وشبه الجاهزة وخيارات المجتمعات والمنازل المناسبة للاستثمار",
    propertyContext: "الخيارات الجاهزة وشبه الجاهزة",
    ctaVerb: "العثور على",
  },
} as const;

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildTransactionCategoryPage({
  country,
  city,
  communitySlug,
  communityData,
  transactionType,
  category,
}: {
  country: CountryPageData;
  city?: CityPageData | null;
  communitySlug?: string;
  communityData?: CommunityDetailData;
  transactionType: TransactionCategoryType;
  category: SaleCategoryDefinition;
}): TransactionCategoryPageData | null {
  const transaction = transactionCopy[transactionType];
  const resolvedCommunitySlug = communityData?.slug || communitySlug;

  if (resolvedCommunitySlug && !city) {
    return null;
  }

  const locationLevel: TransactionLocationLevel = resolvedCommunitySlug
    ? "community"
    : city
      ? "city"
      : "country";
  const communityName =
    communityData?.name ||
    (resolvedCommunitySlug ? titleFromSlug(resolvedCommunitySlug) : "");
  const rawLocationName = communityName || city?.name || country.countryName;
  const rawShortLocationName = communityName || city?.name || country.shortName;
  const locationName = rawLocationName;
  const shortLocationName = rawShortLocationName;
  const parentRoute =
    resolvedCommunitySlug && city
      ? `${city.route}/communities/${resolvedCommunitySlug}`
      : city
        ? city.route
        : country.route;
  const transactionRoute = `${parentRoute}/${transaction.routeSegment}`;
  const route = `${transactionRoute}/${category.slug}`;
  const title = `${category.pluralName} ${transaction.label} في ${shortLocationName}`;
  const description = `${transaction.intro} لـ ${category.pluralName} في ${shortLocationName} مع APIL Properties.`;

  const breadcrumbs: CountryBreadcrumbItem[] = [
    { label: "الرئيسية", href: "/" },
    { label: country.shortName, href: country.route },
  ];

  if (city) {
    breadcrumbs.push({ label: city.name, href: city.route });
  }

  if (resolvedCommunitySlug && city) {
    breadcrumbs.push(
      { label: "المجتمعات", href: `${city.route}/communities` },
      { label: communityName, href: parentRoute },
    );
  }

  breadcrumbs.push(
    {
      label: `${transaction.parentTitle} في ${shortLocationName}`,
      href: transactionRoute,
    },
    { label: title, href: route },
  );

  const oppositeType: TransactionCategoryType =
    transactionType === "offplan" ? "resale" : "offplan";
  const oppositeTransaction = transactionCopy[oppositeType];
  const saleRoute = `${parentRoute}/sale`;

  return {
    countrySlug: country.slug,
    citySlug: city?.slug,
    communitySlug: resolvedCommunitySlug,
    categorySlug: category.slug,
    transactionType,
    locationLevel,
    locationName,
    shortLocationName,
    route,
    category,
    templateKey: `${country.slug}-${city?.slug || "country"}-${resolvedCommunitySlug || locationLevel}-${transactionType}-${category.slug}`,
    hero: {
      title,
      description,
      image:
        category.image ||
        (transactionType === "offplan"
          ? country.offPlan.hero.image
          : country.resale.hero.image),
      imageAlt: category.imageAlt || `${title} مع APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `${transaction.keyword} ${category.pluralName} ${shortLocationName}, ${title}, عقارات ${shortLocationName}`,
    },
    breadcrumbs,
    propertiesHeading: title,
    projectsHeading:
      transactionType === "offplan"
        ? `مشاريع على الخارطة ذات صلة لـ ${category.pluralName} في ${shortLocationName}`
        : `مشاريع ذات صلة لـ ${category.pluralName} في ${shortLocationName}`,
    seoBlocks: [
      {
        title: `استكشف ${title}`,
        body: `يمكن أن تناسب ${title} ميزانيات ومخططات وأهدافا استثمارية مختلفة. تساعد APIL Properties المشترين على مقارنة خيارات ${transaction.propertyContext} والقوائم المتاحة والمواقع والقيمة طويلة الأجل في صفحة جاهزة لمحركات البحث.`,
      },
      {
        title: `قالب فئة ديناميكي لـ ${transaction.label}`,
        body: `يتم إنشاء هذه الصفحة من نوع المعاملة والفئة وبيانات الموقع. تدعم نفس البنية صفحات الدولة والمدينة والمجتمع للشقق والفلل والتاون هاوس والبنتهاوس والقصور وأنواع العقارات المستقبلية دون تكرار كود التخطيط.`,
      },
    ],
    internalLinks: [
      {
        label: `${transaction.parentTitle} في ${shortLocationName}`,
        href: transactionRoute,
        description: `اعرض كل خيارات ${transaction.keyword} في ${shortLocationName}.`,
      },
      {
        label: `عقارات للبيع في ${shortLocationName}`,
        href: saleRoute,
        description: `تصفح قوائم البيع وأنواع العقارات في ${shortLocationName}.`,
      },
      {
        label: `${oppositeTransaction.parentTitle} في ${shortLocationName}`,
        href: `${parentRoute}/${oppositeTransaction.routeSegment}`,
        description: `قارن منازل ومشاريع ${oppositeTransaction.keyword}.`,
      },
    ].filter((link) => link.href !== route),
    faqs: [
      {
        id: `${country.slug}-${city?.slug || "country"}-${resolvedCommunitySlug || locationLevel}-${transactionType}-${category.slug}-faq-1`,
        question: `هل ${title} مناسبة للاستثمار؟`,
        answer:
          "يمكن أن تكون خيارات قوية عند مراجعة السعر والموقع وخطة الدفع أو الجاهزية وطلب المجتمع وإمكانات الإيجار طويلة الأجل بعناية.",
      },
      {
        id: `${country.slug}-${city?.slug || "country"}-${resolvedCommunitySlug || locationLevel}-${transactionType}-${category.slug}-faq-2`,
        question: `هل يمكن للأجانب شراء ${category.pluralName} في ${shortLocationName}؟`,
        answer:
          "يمكن للمشترين الأجانب شراء العقارات المؤهلة في مناطق التملك الحر المحددة، وفقا للقواعد المطبقة على الموقع والمشروع المختارين.",
      },
      {
        id: `${country.slug}-${city?.slug || "country"}-${resolvedCommunitySlug || locationLevel}-${transactionType}-${category.slug}-faq-3`,
        question: "هل يمكن لهذا القالب دعم فئات ومواقع أخرى؟",
        answer:
          "نعم. تعتمد الصفحة على بيانات المعاملة والفئة والموقع القابلة لإعادة الاستخدام، لذلك يمكن لصفحات الدول والمدن والمجتمعات المستقبلية استخدام نفس القالب.",
      },
    ],
    cta: {
      title: `تحتاج مساعدة في ${transaction.ctaVerb} ${category.pluralName} في ${shortLocationName}؟`,
      description: `شارك ميزانيتك وموقعك المفضل وأهدافك العقارية. سيساعدك مستشارو APIL في اختيار ${category.pluralName} ${transaction.keyword} مناسبة.`,
      primaryLabel: "تحدث إلى مستشار",
      primaryHref: "/ar/uae/contact",
      secondaryLabel: "عرض كل العقارات",
      secondaryHref: "/properties",
    },
  };
}

export async function resolveTransactionCategoryPage({
  countrySlug,
  citySlug,
  communitySlug,
  communityData,
  transactionType,
  categorySlug,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  communitySlug?: string;
  communityData?: CommunityDetailData;
  transactionType: TransactionCategoryType;
  categorySlug: string;
  locale?: ApiLocale;
}): Promise<TransactionCategoryPageData | null> {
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

  return buildTransactionCategoryPage({
    country,
    city,
    communitySlug,
    communityData,
    transactionType,
    category,
  });
}

export async function getCountryTransactionCategoryStaticParams(
  transactionType: TransactionCategoryType,
  locale: ApiLocale = "ar",
) {
  const [countries, categories] = await Promise.all([
    fetchCountryPageSlugs(locale),
    fetchApiCategorySlugs(locale),
  ]);
  return countries.flatMap((country) =>
    categories.map((category) => ({
      country,
      category,
      transactionType,
    })),
  );
}

export async function getCityTransactionCategoryStaticParams(
  transactionType: TransactionCategoryType,
  locale: ApiLocale = "ar",
) {
  const [cities, categories] = await Promise.all([
    fetchCityPageStaticParams(locale),
    fetchApiCategorySlugs(locale),
  ]);
  return cities.flatMap(({ country, city }) =>
    categories.map((category) => ({
      country,
      city,
      category,
      transactionType,
    })),
  );
}
