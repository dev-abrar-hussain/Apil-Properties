import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountryPageData,
  CountrySeoBlock,
} from "./countries";
import {
  getCityPage,
  type CityPageData,
} from "./cities";
import { getCountryPage } from "./countries";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import {
  fetchCityPageStaticParams,
  resolveCityPage,
} from "@/utils/cityPageFetch";
import {
  fetchCountryPageSlugs,
  resolveCountryPage,
} from "@/utils/countryPageFetch";
import { CachedFetch } from "@/utils/fetch";

export type ServiceCategoryIcon =
  | "property-management"
  | "mortgage-services"
  | "golden-visa"
  | "conveyancing"
  | "investment-advisory"
  | "holiday-homes";

export interface ServiceCityCard {
  title: string;
  href: string;
  image: string;
  imageAlt: string;
  servicesCount: string;
  featuredService: string;
}

export interface ServiceCategoryCard {
  title: string;
  slug: string;
  href: string;
  description: string;
  icon: ServiceCategoryIcon;
}

export interface ServicesPageData {
  countrySlug: string;
  citySlug?: string;
  countryName: string;
  shortCountryName: string;
  locationName: string;
  templateKey: string;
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
  cityCards?: ServiceCityCard[];
  serviceCategories: ServiceCategoryCard[];
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
  faqs: CountryFAQItem[];
}

export type CountryServicesPageData = ServicesPageData & {
  cityCards: ServiceCityCard[];
};

export interface ServiceDetailPageData {
  countrySlug: string;
  citySlug?: string;
  countryName: string;
  locationName: string;
  templateKey: string;
  route: string;
  service: ServiceCategoryCard;
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  detailHtml?: string;
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  stats: Array<{
    label: string;
    value: string;
    icon?: string;
    iconAlt?: string;
  }>;
  featureStats?: Array<{
    label: string;
    value: string;
    icon?: string;
    iconAlt?: string;
  }>;
  highlights: string[];
  sectionOne?: {
    title?: string;
    description?: string;
  };
  overviewVideo?: {
    title?: string;
    image?: string;
    imageAlt?: string;
    videoId?: string;
    description?: string;
    duration?: string;
    uploadDate?: string;
  };
  serviceContent?: {
    title?: string;
    description?: string;
    image?: string;
    imageAlt?: string;
  };
  serviceContents?: Array<{
    title?: string;
    description?: string;
    image?: string;
    imageAlt?: string;
  }>;
  processSection?: {
    title?: string;
    description?: string;
    image?: string;
    imageAlt?: string;
  };
  estateContent?: {
    title?: string;
    description?: string;
    image?: string;
    imageAlt?: string;
  };
  bestSection?: {
    title?: string;
    description?: string;
    items: Array<{
      title: string;
      description?: string;
      image?: string;
      imageAlt?: string;
    }>;
  };
  benefitsSection?: {
    title?: string;
    description?: string;
    items: Array<{
      title: string;
      description?: string;
      image?: string;
      imageAlt?: string;
    }>;
  };
  propertyTypesHeading?: string;
  propertyTypes: Array<{
    title: string;
    description: string;
    image: string;
    imageAlt?: string;
    icon?: string;
    iconAlt?: string;
  }>;
  process: Array<{
    step: string;
    title: string;
    description?: string;
    image?: string;
    imageAlt?: string;
  }>;
  faqs: CountryFAQItem[];
  properties?: any[];
  questions?: any[];
  country?: { id?: number; name?: string | null; slug?: string | null } | null;
  city?: { id?: number; name?: string | null; slug?: string | null } | null;
}

const serviceCategories = [
  {
    title: "إدارة العقارات",
    slug: "property-management",
    description: "إدارة شاملة لجميع أنواع العقارات",
    icon: "property-management",
  },
  {
    title: "خدمات التمويل العقاري",
    slug: "mortgage-services",
    description: "حلول تمويل عقاري واضحة وسهلة",
    icon: "mortgage-services",
  },
  {
    title: "الإقامة الذهبية",
    slug: "golden-visa",
    description: "حلول إقامة في الإمارات للمستثمرين",
    icon: "golden-visa",
  },
  {
    title: "نقل الملكية",
    slug: "conveyancing",
    description: "دعم قانوني ونقل ملكية بسلاسة",
    icon: "conveyancing",
  },
  {
    title: "استشارات استثمارية",
    slug: "investment-advisory",
    description: "استشارات عقارية تركز على العائد",
    icon: "investment-advisory",
  },
  {
    title: "بيوت العطلات",
    slug: "holiday-homes",
    description: "إعداد وإدارة بيوت العطلات",
    icon: "holiday-homes",
  },
] satisfies Omit<ServiceCategoryCard, "href">[];

const uaeServiceCities: ServiceCityCard[] = [
  {
    title: "Dubai",
    href: "/uae/dubai/services",
    image: "/assets/images/Downtown.png",
    imageAlt: "أفق دبي لخدمات APIL",
    servicesCount: "12 خدمة",
    featuredService: "متخصصو العقارات الفاخرة",
  },
  {
    title: "Abu Dhabi",
    href: "/uae/abu-dhabi/services",
    image: "/assets/images/CommunityImage.png",
    imageAlt: "أفق أبوظبي لخدمات APIL",
    servicesCount: "8 خدمات",
    featuredService: "استشارات استثمارية",
  },
  {
    title: "Sharjah",
    href: "/uae/sharjah/services",
    image: "/assets/images/community-project.png",
    imageAlt: "أفق الشارقة لخدمات APIL",
    servicesCount: "5 خدمات",
    featuredService: "دعم الملاك",
  },
  {
    title: "Ras Al Khaimah",
    href: "/uae/ras-al-khaimah/services",
    image: "/assets/images/palmjumeirah.png",
    imageAlt: "واجهة رأس الخيمة البحرية لخدمات APIL",
    servicesCount: "4 خدمات",
    featuredService: "بيوت العطلات",
  },
];

function buildCountryServicesPage(
  country: CountryPageData,
): CountryServicesPageData {
  const route = `${country.route}/services`;
  const shortName = country.shortName;

  return {
    countrySlug: country.slug,
    countryName: country.countryName,
    shortCountryName: shortName,
    locationName: shortName,
    templateKey: `${country.slug}-services`,
    route,
    hero: {
      title: `خدمات عقارية في ${shortName}`,
      description:
        "احصل على دعم متخصص في إدارة العقارات، التمويل العقاري، الإقامة الذهبية، نقل الملكية، الاستشارات الاستثمارية وبيوت العطلات.",
      image:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
      imageAlt: `أفق ${shortName} لخدمات العقارات`,
    },
    seo: {
      title: `خدمات عقارية في ${shortName} | APIL Properties`,
      description: `استكشف خدمات APIL Properties في ${shortName}، بما في ذلك إدارة العقارات، التمويل العقاري، الإقامة الذهبية، نقل الملكية، الاستشارات الاستثمارية وبيوت العطلات.`,
      keywords: `خدمات عقارية ${shortName}, إدارة عقارات ${shortName}, تمويل عقاري ${shortName}, إقامة ذهبية ${shortName}, خدمات APIL`,
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: shortName, href: country.route },
      { label: "الخدمات", href: route },
    ],
    cityCards: uaeServiceCities,
    serviceCategories: serviceCategories.map((service) => ({
      ...service,
      href: `${route}/${service.slug}`,
    })),
    seoBlocks: [
      {
        title: `استكشف خدمات APIL في ${shortName}`,
        body: `توفر APIL Properties أهم الخدمات العقارية ضمن مركز واحد على مستوى ${shortName}. يمكن للمشترين والمستثمرين والملاك والبائعين الوصول إلى دعم إدارة العقارات والتمويل ونقل الملكية والإقامة والاستشارات وتشغيل بيوت العطلات.`,
      },
      {
        title: "مركز خدمات قابل للتوسع للمواقع المستقبلية",
        body: "تعتمد صفحة الخدمات هذه على بيانات الدولة وفئات الخدمات وبطاقات المدن القابلة لإعادة الاستخدام. ويمكن للبنية نفسها دعم صفحات الخدمات على مستوى المدن وصفحات تفاصيل كل خدمة لاحقا دون تكرار كود التخطيط.",
      },
    ],
    faqs: [
      {
        id: `${country.slug}-services-faq-1`,
        question: `ما الخدمات العقارية التي تقدمها APIL في ${shortName}؟`,
        answer:
          "تدعم APIL إدارة العقارات، إرشادات التمويل العقاري، مساعدة الإقامة الذهبية، نقل الملكية، الاستشارات الاستثمارية وإعداد بيوت العطلات.",
      },
      {
        id: `${country.slug}-services-faq-2`,
        question: "هل يمكن لاحقا تصفية الخدمات حسب المدينة؟",
        answer:
          "نعم. بيانات الصفحة تفصل بالفعل بين بطاقات خدمات المدن وفئات الخدمات، لذلك يمكن لصفحات الخدمات على مستوى المدن استخدام البنية نفسها.",
      },
      {
        id: `${country.slug}-services-faq-3`,
        question: "هل سيكون لكل خدمة صفحة تفاصيل؟",
        answer:
          "روابط الفئات مجهزة لصفحات التفاصيل المستقبلية، لذلك يمكن لكل خدمة لاحقا أن تحصل على صفحة جاهزة للسيو ضمن تسلسل الدولة أو المدينة.",
      },
    ],
  };
}

export function getCountryServicesPage(
  countrySlug: string,
): CountryServicesPageData | null {
  const country = getCountryPage(countrySlug);

  return country ? buildCountryServicesPage(country) : null;
}

export async function resolveCountryServicesPage(
  countrySlug: string,
): Promise<CountryServicesPageData | null> {
  const country = await resolveCountryPage(countrySlug, "ar");

  return country ? buildCountryServicesPage(country) : null;
}

function buildCityServicesPage(
  country: CountryPageData,
  city: CityPageData,
): ServicesPageData {
  const route = `${city.route}/services`;

  return {
    countrySlug: country.slug,
    citySlug: city.slug,
    countryName: country.countryName,
    shortCountryName: country.shortName,
    locationName: city.name,
    templateKey: `${country.slug}-${city.slug}-services`,
    route,
    hero: {
      title: `خدمات عقارية في ${city.name}`,
      description: `احصل على دعم محلي من APIL في إدارة العقارات، التمويل العقاري، الإقامة الذهبية، نقل الملكية، الاستشارات الاستثمارية وبيوت العطلات في ${city.name}.`,
      image: city.hero.image,
      imageAlt: `خدمات عقارية في ${city.name}`,
    },
    seo: {
      title: `خدمات عقارية في ${city.name} | APIL Properties`,
      description: `استكشف خدمات APIL Properties في ${city.name}، بما في ذلك إدارة العقارات، التمويل العقاري، الإقامة الذهبية، نقل الملكية، الاستشارات الاستثمارية وبيوت العطلات.`,
      keywords: `خدمات عقارية ${city.name}, إدارة عقارات ${city.name}, تمويل عقاري ${city.name}, إقامة ذهبية ${city.name}, خدمات APIL ${city.name}`,
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: "الخدمات", href: route },
    ],
    serviceCategories: serviceCategories.map((service) => ({
      ...service,
      href: `${route}/${service.slug}`,
    })),
    seoBlocks: [
      {
        title: `استكشف خدمات APIL في ${city.name}`,
        body: `يمكن للمشترين والبائعين والملاك والمستثمرين في ${city.name} الاستفادة من خدمات APIL في الإدارة والتمويل ونقل الملكية والإرشاد حول الإقامة والاستشارات وإعداد بيوت العطلات. تحافظ صفحة خدمات المدينة هذه على نظام خدمات APIL نفسه مع التركيز على احتياجات المدينة.`,
      },
      {
        title: `مركز خدمات على مستوى مدينة ${city.name}`,
        body: "يتم إنشاء الصفحة من بيانات المدينة والدولة، لذلك يمكن لصفحات خدمات المدن الأخرى استخدام القالب نفسه مع مسارات تنقل ومحتوى رئيسي ونصوص سيو وروابط خدمات مختلفة.",
      },
    ],
    faqs: [
      {
        id: `${country.slug}-${city.slug}-services-faq-1`,
        question: `ما خدمات APIL المتوفرة في ${city.name}؟`,
        answer:
          "تدعم APIL إدارة العقارات، إرشادات التمويل العقاري، مساعدة الإقامة الذهبية، نقل الملكية، الاستشارات الاستثمارية وإعداد بيوت العطلات.",
      },
      {
        id: `${country.slug}-${city.slug}-services-faq-2`,
        question: `هل يمكنني الحصول على استشارة عقارية خاصة بمدينة ${city.name}؟`,
        answer:
          "نعم. تم بناء صفحة خدمات المدينة حول الاحتياجات العقارية المحلية، لذلك يمكن للمستشارين مساعدتك في اختيار الخدمة حسب الميزانية ونوع العقار والموقع.",
      },
      {
        id: `${country.slug}-${city.slug}-services-faq-3`,
        question: "هل سيكون لكل خدمة صفحة تفاصيل لاحقا؟",
        answer:
          "نعم. روابط فئات الخدمات منظمة بالفعل تحت مسار خدمات المدينة، وهي جاهزة لصفحات التفاصيل المستقبلية.",
      },
    ],
  };
}

export function getCityServicesPage({
  countrySlug,
  citySlug,
}: {
  countrySlug: string;
  citySlug: string;
}): ServicesPageData | null {
  const country = getCountryPage(countrySlug);
  const city = getCityPage(countrySlug, citySlug);

  if (!country || !city) {
    return null;
  }

  return buildCityServicesPage(country, city);
}

export async function resolveCityServicesPage({
  countrySlug,
  citySlug,
}: {
  countrySlug: string;
  citySlug: string;
}): Promise<ServicesPageData | null> {
  const [country, city] = await Promise.all([
    resolveCountryPage(countrySlug, "ar"),
    resolveCityPage(countrySlug, citySlug, "ar"),
  ]);

  if (!country || !city) {
    return null;
  }

  return buildCityServicesPage(country, city);
}

export function getServiceDetailPage(
  page: ServicesPageData,
  serviceSlug: string,
): ServiceDetailPageData | null {
  const service = page.serviceCategories.find(
    (item) => item.slug === serviceSlug,
  );

  if (!service) {
    return null;
  }

  const route = `${page.route}/${service.slug}`;
  const location = page.locationName;
  const serviceTitle = `${service.title} في ${location}`;

  return {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    countryName: page.countryName,
    locationName: location,
    templateKey: `${page.templateKey}-${service.slug}`,
    route,
    service: {
      ...service,
      href: route,
    },
    hero: {
      title: serviceTitle,
      description: `${service.description}. تعاون مع APIL Properties للحصول على إرشاد واضح ودعم موثوق وتجربة عقارية أكثر سلاسة في ${location}.`,
      image: page.hero.image,
      imageAlt: `${service.title} من APIL Properties في ${location}`,
    },
    seo: {
      title: `${serviceTitle} | APIL Properties`,
      description: `استكشف ${service.title} مع APIL Properties في ${location}. احصل على دعم عقاري متخصص وإرشاد عملي وخطوات واضحة.`,
      keywords: `${service.title} ${location}, خدمات APIL Properties, خدمات عقارية ${location}`,
    },
    breadcrumbs: [
      ...page.breadcrumbs,
      {
        label: service.title,
        href: route,
      },
    ],
    stats: [
      { label: "تقييم العملاء", value: "4.9/5" },
      { label: "دعم متخصص", value: "24/7" },
      { label: "خبرة محلية", value: "15+ سنة" },
      { label: "وقت الاستجابة", value: "30 دقيقة" },
    ],
    highlights: [
      "مستشار خدمة مخصص من APIL",
      "عملية شفافة من البداية إلى النهاية",
      "إرشاد محلي لاتخاذ قرارات أفضل",
      "دعم في المستندات والمتابعة",
    ],
    propertyTypes: [
      {
        title: "عقارات سكنية",
        description: "شقق وفلل وتاون هاوس ومنازل عائلية ضمن أهم المجتمعات.",
        image: "/assets/images/property1.webp",
      },
      {
        title: "أصول تجارية",
        description:
          "دعم عقاري للمكاتب والتجزئة والاستخدامات المختلطة للمستثمرين والملاك.",
        image: "/assets/images/Downtown.png",
      },
      {
        title: "محافظ استثمارية",
        description:
          "إرشاد منظم للملاك والمشترين والمستثمرين على المدى الطويل.",
        image: "/assets/images/community-project.png",
      },
      {
        title: "متطلبات خاصة",
        description:
          "مساعدة مخصصة للحالات العقارية الخاصة واحتياجات المستندات والاستشارة.",
        image: "/assets/images/palmjumeirah.png",
      },
    ],
    process: [
      { step: "01", title: "فهم المتطلبات" },
      { step: "02", title: "مراجعة الأهداف العقارية" },
      { step: "03", title: "إعداد خطة الخدمة" },
      { step: "04", title: "إدارة المستندات" },
      { step: "05", title: "تنسيق التنفيذ" },
      { step: "06", title: "التقرير والمتابعة" },
    ],
    faqs: [
      {
        id: `${page.templateKey}-${service.slug}-faq-1`,
        question: `هل تقدم APIL خدمة ${service.title} في ${location}؟`,
        answer: `نعم. تقدم APIL Properties دعم ${service.title} في ${location} مع إرشاد مصمم حسب أهدافك العقارية.`,
      },
      {
        id: `${page.templateKey}-${service.slug}-faq-2`,
        question: "كيف أبدأ؟",
        answer:
          "تواصل مع APIL Properties وشاركنا متطلباتك. سيراجع فريقنا حالتك ويوصي بالخطوات التالية.",
      },
      {
        id: `${page.templateKey}-${service.slug}-faq-3`,
        question: "هل يمكن تخصيص الخدمة؟",
        answer:
          "نعم. يمكن تعديل دعم الخدمة حسب نوع العقار والموقع والجدول الزمني وهدفك العقاري.",
      },
    ],
  };
}

export function getCountryServiceDetailPage({
  countrySlug,
  serviceSlug,
}: {
  countrySlug: string;
  serviceSlug: string;
}): ServiceDetailPageData | null {
  const page = getCountryServicesPage(countrySlug);

  return page ? getServiceDetailPage(page, serviceSlug) : null;
}

export function getCityServiceDetailPage({
  countrySlug,
  citySlug,
  serviceSlug,
}: {
  countrySlug: string;
  citySlug: string;
  serviceSlug: string;
}): ServiceDetailPageData | null {
  const page = getCityServicesPage({ countrySlug, citySlug });

  return page ? getServiceDetailPage(page, serviceSlug) : null;
}

export async function resolveCountryServiceDetailPage({
  countrySlug,
  serviceSlug,
}: {
  countrySlug: string;
  serviceSlug: string;
}): Promise<ServiceDetailPageData | null> {
  const page = await resolveCountryServicesPage(countrySlug);

  return page ? getServiceDetailPage(page, serviceSlug) : null;
}

export async function resolveCityServiceDetailPage({
  countrySlug,
  citySlug,
  serviceSlug,
}: {
  countrySlug: string;
  citySlug: string;
  serviceSlug: string;
}): Promise<ServiceDetailPageData | null> {
  const page = await resolveCityServicesPage({ countrySlug, citySlug });

  return page ? getServiceDetailPage(page, serviceSlug) : null;
}

interface ServiceStaticApiItem {
  slug?: string | null;
  country?: { slug?: string | null } | null;
  city?: { slug?: string | null } | null;
}

async function fetchServiceStaticItems() {
  try {
    const response = await CachedFetch<{ data?: ServiceStaticApiItem[] }>(
      "services?per_page=500",
      3600,
      "ar",
    );
    return response.data || [];
  } catch {
    return [];
  }
}

export async function getCountryServicesStaticParams() {
  return (await fetchCountryPageSlugs("ar")).map((country) => ({ country }));
}

export function getCityServicesStaticParams() {
  return fetchCityPageStaticParams("ar");
}

export async function getCountryServiceDetailStaticParams() {
  const items = await fetchServiceStaticItems();
  return items.reduce<Array<{ country: string; service: string }>>(
    (params, item) => {
      const country = item.country?.slug?.trim();
      const service = item.slug?.trim();
      if (country && service && !item.city?.slug) params.push({ country, service });
      return params;
    },
    [],
  );
}

export async function getCityServiceDetailStaticParams() {
  const items = await fetchServiceStaticItems();
  return items.reduce<
    Array<{ country: string; city: string; service: string }>
  >((params, item) => {
    const country = item.country?.slug?.trim();
    const city = item.city?.slug?.trim();
    const service = item.slug?.trim();
    if (country && city && service) params.push({ country, city, service });
    return params;
  }, []);
}
