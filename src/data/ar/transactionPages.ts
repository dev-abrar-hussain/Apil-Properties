import { getCityPage } from "./cities";
import { fetchCityPageStaticParams } from "@/utils/cityPageFetch";
import { buildCommunityDetailPage } from "./communityDetails";
import {
  getCountryPage,
  type CountryBreadcrumbItem,
  type CountryFAQItem,
  type CountryImageCard,
  type CountrySeoBlock,
} from "./countries";
import type { CommunityDetailData } from "@/utils/communityDetailFetch";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";

export type TransactionPageType = "offplan" | "resale";

export interface TransactionListingPageData {
  countrySlug: string;
  citySlug: string;
  communitySlug?: string;
  scope: "city" | "community";
  transactionType: TransactionPageType;
  route: string;
  cityName: string;
  countryShortName: string;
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
  filters: string[];
  listingHeading: string;
  listingFallbackCount: string;
  relatedHeading?: string;
  relatedCards?: CountryImageCard[];
  developersHeading?: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
  recommended_searches?: boolean;
  locationName?: string;
  faqs: CountryFAQItem[];
}

const transactionConfig = {
  offplan: {
    label: "عقارات على الخارطة",
    routeSegment: "offplan",
    listingHeading: "مشاريع على الخارطة",
    fallbackCount: "1,250+",
    keywords: "مشاريع على الخارطة, عقارات جديدة, عقارات بخطط دفع",
  },
  resale: {
    label: "عقارات إعادة البيع",
    routeSegment: "resale",
    listingHeading: "عقارات إعادة البيع",
    fallbackCount: "8,500+",
    keywords: "عقارات إعادة البيع, منازل جاهزة, شقق جاهزة",
  },
} as const;

export function getCityTransactionPage({
  countrySlug,
  citySlug,
  transactionType,
  countryPage,
  cityPage,
}: {
  countrySlug: string;
  citySlug: string;
  transactionType: TransactionPageType;
  countryPage?: ReturnType<typeof getCountryPage>;
  cityPage?: ReturnType<typeof getCityPage>;
}): TransactionListingPageData | null {
  const country = countryPage || getCountryPage(countrySlug);
  const city = cityPage || getCityPage(countrySlug, citySlug);
  const config = transactionConfig[transactionType];

  if (!country || !city) {
    return null;
  }

  const route = `${city.route}/${config.routeSegment}`;
  const title = `${config.label} في ${city.name}`;
  const description =
    transactionType === "offplan"
      ? `استكشف مشاريع على الخارطة في ${city.name} مع خطط دفع مرنة وإطلاقات مطورين وفرص مناسبة للاستثمار.`
      : `تصفح عقارات إعادة البيع في ${city.name}، بما يشمل المنازل الجاهزة وشبه الجاهزة داخل المجتمعات القائمة.`;

  return {
    countrySlug: country.slug,
    citySlug: city.slug,
    scope: "city",
    transactionType,
    route,
    cityName: city.name,
    countryShortName: country.shortName,
    hero: {
      title,
      description,
      image:
        transactionType === "offplan"
          ? country.offPlan.hero.image
          : country.resale.hero.image,
      imageAlt: `${title} مع APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `${config.keywords} في ${city.name}, عقارات ${city.name}, APIL Properties`,
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: title, href: route },
    ],
    filters:
      transactionType === "offplan"
        ? country.offPlan.filters
        : country.resale.filters,
    listingHeading: config.listingHeading,
    listingFallbackCount: config.fallbackCount,
    relatedHeading:
      transactionType === "resale"
        ? `أفضل المجتمعات لإعادة البيع في ${city.name}`
        : undefined,
    relatedCards: transactionType === "resale" ? city.communities : undefined,
    developersHeading:
      transactionType === "offplan"
        ? `أبرز المطورين في ${city.name}`
        : undefined,
    seoBlocks: [
      {
        title: `استكشف ${title}`,
        body:
          transactionType === "offplan"
            ? `تضم ${city.name} مجموعة قوية من الإطلاقات السكنية الجديدة عبر الشقق والفلل والتاون هاوس والمشاريع ذات العلامات التجارية. تحافظ هذه الصفحة على رحلة العقارات على الخارطة على مستوى المدينة مع التركيز على المشاريع الحية والفلاتر ومحتوى SEO والأسئلة الشائعة.`
            : `تساعد عقارات إعادة البيع في ${city.name} المشترين على مقارنة المنازل الجاهزة والمجتمعات القائمة والأسعار الحالية وخيارات التملك العملية. تحافظ هذه الصفحة على تنظيم تجربة إعادة البيع حسب المدينة مع استخدام نفس نظام تصميم APIL.`,
      },
      {
        title: `صفحة ديناميكية لـ ${config.label} في ${city.name}`,
        body: `تعتمد صفحة المعاملة للمدينة على قوالب قابلة لإعادة الاستخدام وبيانات المدينة. يمكن لمدن مستقبلية مثل أبوظبي والشارقة ورأس الخيمة وعجمان والفجيرة وأم القيوين استخدام نفس البنية دون تكرار كود الصفحة.`,
      },
    ],
    faqs: [
      {
        id: `${city.slug}-${transactionType}-faq-1`,
        question: `هل ${config.label} في ${city.name} مناسبة للاستثمار؟`,
        answer:
          "يمكن أن تكون خيارات قوية عند مراجعة السعر وطلب المجتمع وموعد التسليم أو الجاهزية ونوع العقار وإمكانات الإيجار طويلة الأجل بعناية.",
      },
      {
        id: `${city.slug}-${transactionType}-faq-2`,
        question: `هل يمكن للأجانب شراء عقار في ${city.name}؟`,
        answer:
          "يمكن للمشترين الأجانب شراء العقارات المؤهلة في مناطق التملك الحر المحددة، وفقا للقواعد المطبقة على المجتمع والمشروع المختارين.",
      },
      {
        id: `${city.slug}-${transactionType}-faq-3`,
        question: "هل يمكن لهذه الصفحة دعم مدن أخرى؟",
        answer:
          "نعم. يستخدم المسار بيانات المدينة وقوالب APIL وأقسام قوائم قابلة لإعادة الاستخدام، لذلك يمكن لمسارات المدن الأخرى استخدام نفس الواجهة مع فلاتر ومحتوى API مختلف.",
      },
    ],
  };
}

export function getCityTransactionStaticParams(
  transactionType: TransactionPageType,
) {
  return fetchCityPageStaticParams("ar").then((params) =>
    params.map(({ country, city }) => ({
      country,
      city,
      transactionType,
    })),
  );
}

export function getCommunityTransactionPage({
  countrySlug,
  citySlug,
  communityData,
  transactionType,
  countryPage,
  cityPage,
}: {
  countrySlug: string;
  citySlug: string;
  communityData: CommunityDetailData;
  transactionType: TransactionPageType;
  countryPage?: ReturnType<typeof getCountryPage>;
  cityPage?: ReturnType<typeof getCityPage>;
}): TransactionListingPageData | null {
  const country = countryPage || getCountryPage(countrySlug);
  const city = cityPage || getCityPage(countrySlug, citySlug);
  const communityPage = buildCommunityDetailPage(
    countrySlug,
    citySlug,
    communityData,
    { country, city },
  );
  const config = transactionConfig[transactionType];

  if (!country || !city || !communityPage) {
    return null;
  }

  const route = `${communityPage.route}/${config.routeSegment}`;
  const title = `${config.label} في ${communityData.name}`;
  const description =
    transactionType === "offplan"
      ? `استكشف مشاريع على الخارطة في ${communityData.name} مع خطط دفع مرنة وإطلاقات مطورين وفرص مناسبة للاستثمار.`
      : `تصفح عقارات إعادة البيع في ${communityData.name}، بما يشمل المنازل الجاهزة وشبه الجاهزة داخل هذا المجتمع القائم.`;

  return {
    countrySlug: country.slug,
    citySlug: city.slug,
    communitySlug: communityData.slug,
    scope: "community",
    transactionType,
    route,
    cityName: communityData.name,
    countryShortName: country.shortName,
    hero: {
      title,
      description,
      image:
        transactionType === "offplan"
          ? communityPage.hero.image
          : country.resale.hero.image,
      imageAlt: `${title} مع APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `${config.keywords} في ${communityData.name}, مجتمعات ${city.name}, APIL Properties`,
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: "المجتمعات", href: `${city.route}/communities` },
      { label: communityData.name, href: communityPage.route },
      { label: title, href: route },
    ],
    filters:
      transactionType === "offplan"
        ? country.offPlan.filters
        : country.resale.filters,
    listingHeading: config.listingHeading,
    listingFallbackCount: config.fallbackCount,
    developersHeading: undefined,
    seoBlocks: [
      {
        title: `استكشف ${title}`,
        body:
          transactionType === "offplan"
            ? `تساعد مشاريع ${communityData.name} على الخارطة المشترين على مقارنة الإطلاقات الجديدة وخطط الدفع والمطورين ومواعيد التسليم داخل ${city.name}.`
            : `تساعد عقارات إعادة البيع في ${communityData.name} المشترين على مقارنة المنازل الجاهزة والمخططات والأسعار الحالية وسهولة الوصول للمجتمع قبل اختيار الخيارات المناسبة.`,
      },
      {
        title: `صفحة ديناميكية لـ ${config.label} في ${communityData.name}`,
        body: "تستخدم صفحة معاملة المجتمع نفس قالب APIL القابل لإعادة الاستخدام مثل صفحات الدولة والمدينة، مع روابط تنقل ومحتوى وفلاتر API خاصة بالمجتمع.",
      },
    ],
    faqs: [
      {
        id: `${communityData.slug}-${transactionType}-faq-1`,
        question: `هل ${config.label} في ${communityData.name} مناسبة للاستثمار؟`,
        answer:
          "يمكن أن تكون خيارات قوية عند مراجعة السعر والموقع ونوع العقار والجاهزية أو موعد التسليم وطلب الإيجار بعناية.",
      },
      {
        id: `${communityData.slug}-${transactionType}-faq-2`,
        question: `هل يمكن للأجانب شراء عقار في ${communityData.name}؟`,
        answer:
          "يمكن للمشترين الأجانب شراء العقارات المؤهلة في مناطق التملك الحر المحددة، وفقا للقواعد المطبقة على المشروع والمجتمع المختارين.",
      },
      {
        id: `${communityData.slug}-${transactionType}-faq-3`,
        question: "هل يمكن لهذه الصفحة دعم مجتمعات أخرى؟",
        answer:
          "نعم. يتم إنشاء الصفحة من بيانات المجتمع والقوالب القابلة لإعادة الاستخدام، لذلك يمكن لكل مسار مجتمع استخدام نفس الواجهة مع محتوى وفلاتر API مختلفة.",
      },
    ],
  };
}
