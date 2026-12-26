import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountryPageData,
  CountrySeoBlock,
} from "./countries";
import {
  getCityPage,
  getCityPageStaticParams,
  type CityPageData,
} from "./cities";
import { getCountryPage, getCountryPageSlugs } from "./countries";
import type { ChartSectionApiData } from "@/components/charts";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import { resolveCityPage } from "@/utils/cityPageFetch";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import type { ApiLocale } from "@/utils/fetch";
import {
  appendServiceLocationOnce,
  collapseDuplicateServiceLocation,
  removeTrailingServiceLocation,
} from "@/utils/serviceLocationText";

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

export interface ServicesPageData extends ChartSectionApiData {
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

export interface ServiceDetailPageData extends ChartSectionApiData {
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
  properties?: Array<{
    id: number;
    slug: string;
    name: string;
    price?: number | null;
    address?: string | null;
    bedroom?: string | null;
    no_of_bathroom?: number | null;
    size_sq_ft?: number | null;
    category?: string | null;
    "360_view"?: string | null;
    community_area?: string | null;
    community_area_id?: number | null;
    images?: Array<{ url: string; alt: string }>;
    agent?: {
      name: string;
      image: string;
      phone_number: string;
      email: string;
    };
  }>;
  questions?: Array<{
    id: number;
    slug: string;
    question: string;
    answer?: string | null;
    country?: { id: number; slug: string; name?: string | null } | null;
    city?: { id: number; slug: string; name?: string | null } | null;
    questionCategory?: {
      id: number;
      slug: string;
      question_category_name: string;
    } | null;
    question_category?: {
      id: number;
      slug: string;
      name?: string | null;
      question_category_name?: string | null;
    } | null;
    category?: {
      id?: number;
      slug?: string | null;
      name?: string | null;
    } | null;
  }>;
  country?: {
    id?: number;
    name?: string | null;
    slug?: string | null;
  } | null;
  city?: {
    id?: number;
    name?: string | null;
    slug?: string | null;
  } | null;
}

const serviceCategories = [
  {
    title: "Property Management",
    slug: "property-management",
    description: "End-to-end management for all property types",
    icon: "property-management",
  },
  {
    title: "Mortgage Services",
    slug: "mortgage-services",
    description: "Home financing solutions made simple",
    icon: "mortgage-services",
  },
  {
    title: "Golden Visa",
    slug: "golden-visa",
    description: "UAE residency solutions for investors",
    icon: "golden-visa",
  },
  {
    title: "Conveyancing",
    slug: "conveyancing",
    description: "Smooth property transfer and legal support",
    icon: "conveyancing",
  },
  {
    title: "Investment Advisory",
    slug: "investment-advisory",
    description: "ROI-focused real estate consulting",
    icon: "investment-advisory",
  },
  {
    title: "Holiday Homes",
    slug: "holiday-homes",
    description: "Holiday home setup and management",
    icon: "holiday-homes",
  },
] satisfies Omit<ServiceCategoryCard, "href">[];

const uaeServiceCities: ServiceCityCard[] = [
  {
    title: "Dubai",
    href: "/uae/dubai/services",
    image: "/assets/images/Downtown.png",
    imageAlt: "Dubai skyline for APIL services",
    servicesCount: "12 Services",
    featuredService: "Luxury Specialists",
  },
  {
    title: "Abu Dhabi",
    href: "/uae/abu-dhabi/services",
    image: "/assets/images/CommunityImage.png",
    imageAlt: "Abu Dhabi skyline for APIL services",
    servicesCount: "8 Services",
    featuredService: "Investment Advisory",
  },
  {
    title: "Sharjah",
    href: "/uae/sharjah/services",
    image: "/assets/images/community-project.png",
    imageAlt: "Sharjah skyline for APIL services",
    servicesCount: "5 Services",
    featuredService: "Owner Support",
  },
  {
    title: "Ras Al Khaimah",
    href: "/uae/ras-al-khaimah/services",
    image: "/assets/images/palmjumeirah.png",
    imageAlt: "Ras Al Khaimah waterfront for APIL services",
    servicesCount: "4 Services",
    featuredService: "Holiday Homes",
  },
];

function buildCountryServicesPage(
  country: CountryPageData,
  locale?: ApiLocale,
): CountryServicesPageData {
  const route = `${country.route}/services`;
  const shortName = country.shortName;
  const isArabic = locale === "ar";

  return {
    countrySlug: country.slug,
    countryName: country.countryName,
    shortCountryName: shortName,
    locationName: shortName,
    templateKey: `${country.slug}-services`,
    route,
    hero: {
      title: isArabic
        ? `الخدمات العقارية في ${shortName}`
        : `Real Estate Services in ${shortName}`,
      description: isArabic
        ? ""
        : "Get expert support for property management, mortgage guidance, Golden Visa, conveyancing, investment advisory and holiday homes.",
      image:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
      imageAlt: isArabic
        ? `الخدمات العقارية في ${shortName}`
        : `${shortName} real estate services skyline`,
    },
    seo: {
      title: isArabic
        ? `الخدمات العقارية في ${shortName} | APIL Properties`
        : `Real Estate Services in ${shortName} | APIL Properties`,
      description: isArabic
        ? ""
        : `Explore APIL Properties services in ${shortName}, including property management, mortgage services, Golden Visa, conveyancing, investment advisory and holiday homes.`,
      keywords: isArabic
        ? `الخدمات العقارية في ${shortName}`
        : `real estate services ${shortName}, property management ${shortName}, mortgage services ${shortName}, golden visa ${shortName}, APIL services`,
    },
    breadcrumbs: [
      { label: isArabic ? "الرئيسية" : "Home", href: isArabic ? "/ar" : "/" },
      { label: shortName, href: country.route },
      { label: isArabic ? "الخدمات" : "Services", href: route },
    ],
    cityCards: isArabic ? [] : uaeServiceCities,
    serviceCategories: (isArabic ? [] : serviceCategories).map((service) => ({
      ...service,
      href: `${route}/${service.slug}`,
    })),
    seoBlocks: isArabic
      ? []
      : [
          {
            title: `Explore APIL Services Across ${shortName}`,
            body: `APIL Properties brings key real estate services into one country-level hub for ${shortName}. Buyers, investors, owners and sellers can discover support for property management, finance, legal transfer, residency, advisory and holiday home operations.`,
          },
          {
            title: "A Scalable Services Hub for Future Locations",
            body: "This services page is powered by reusable country data, service categories and city cards. The same structure can later support city-level services pages and individual service detail pages without duplicating layout code.",
          },
        ],
    faqs: isArabic
      ? []
      : [
          {
            id: `${country.slug}-services-faq-1`,
            question: `Which real estate services does APIL offer in ${shortName}?`,
            answer:
              "APIL supports property management, mortgage guidance, Golden Visa assistance, conveyancing, investment advisory and holiday home setup.",
          },
          {
            id: `${country.slug}-services-faq-2`,
            question: "Can services be filtered by city later?",
            answer:
              "Yes. The page data already separates city service cards from service categories, so city-level services pages can reuse the same structure.",
          },
          {
            id: `${country.slug}-services-faq-3`,
            question: "Will each service have a detail page?",
            answer:
              "The category links are structured for future detail pages, so each service can later have its own SEO-ready page under the country or city hierarchy.",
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
  locale?: ApiLocale,
): Promise<CountryServicesPageData | null> {
  const country = await resolveCountryPage(countrySlug, locale);

  return country ? buildCountryServicesPage(country, locale) : null;
}

function buildCityServicesPage(
  country: CountryPageData,
  city: CityPageData,
  locale?: ApiLocale,
): ServicesPageData {
  const route = `${city.route}/services`;
  const isArabic = locale === "ar";

  return {
    countrySlug: country.slug,
    citySlug: city.slug,
    countryName: country.countryName,
    shortCountryName: country.shortName,
    locationName: city.name,
    templateKey: `${country.slug}-${city.slug}-services`,
    route,
    hero: {
      title: isArabic
        ? `الخدمات العقارية في ${city.name}`
        : `Real Estate Services in ${city.name}`,
      description: isArabic
        ? ""
        : `Get local APIL support for property management, mortgage guidance, Golden Visa, conveyancing, investment advisory and holiday homes in ${city.name}.`,
      image: city.hero.image,
      imageAlt: isArabic
        ? `الخدمات العقارية في ${city.name}`
        : `${city.name} real estate services`,
    },
    seo: {
      title: isArabic
        ? `الخدمات العقارية في ${city.name} | APIL Properties`
        : `Real Estate Services in ${city.name} | APIL Properties`,
      description: isArabic
        ? ""
        : `Explore APIL Properties services in ${city.name}, including property management, mortgage services, Golden Visa, conveyancing, investment advisory and holiday homes.`,
      keywords: isArabic
        ? `الخدمات العقارية في ${city.name}`
        : `real estate services ${city.name}, property management ${city.name}, mortgage services ${city.name}, golden visa ${city.name}, APIL services ${city.name}`,
    },
    breadcrumbs: [
      { label: isArabic ? "الرئيسية" : "Home", href: isArabic ? "/ar" : "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: isArabic ? "الخدمات" : "Services", href: route },
    ],
    serviceCategories: (isArabic ? [] : serviceCategories).map((service) => ({
      ...service,
      href: `${route}/${service.slug}`,
    })),
    seoBlocks: isArabic
      ? []
      : [
          {
            title: `Explore APIL Services in ${city.name}`,
            body: `${city.name} buyers, sellers, landlords and investors can use APIL service support for management, financing, legal transfer, residency guidance, advisory and holiday home setup. This city services page keeps the same APIL service system but focuses on city-level needs.`,
          },
          {
            title: `A City-Level Services Hub for ${city.name}`,
            body: "The page is generated from city and country data, so other city services pages can reuse the same template with different breadcrumbs, hero content, SEO text and service links.",
          },
        ],
    faqs: isArabic
      ? []
      : [
          {
            id: `${country.slug}-${city.slug}-services-faq-1`,
            question: `Which APIL services are available in ${city.name}?`,
            answer:
              "APIL supports property management, mortgage guidance, Golden Visa assistance, conveyancing, investment advisory and holiday home setup.",
          },
          {
            id: `${country.slug}-${city.slug}-services-faq-2`,
            question: `Can I get city-specific property advice in ${city.name}?`,
            answer:
              "Yes. The city services page is structured around local property needs, so advisors can help with service selection based on budget, property type and location.",
          },
          {
            id: `${country.slug}-${city.slug}-services-faq-3`,
            question: "Will each service have its own detail page later?",
            answer:
              "Yes. Service category links are already structured under the city services route, ready for future detail pages.",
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
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  locale?: ApiLocale;
}): Promise<ServicesPageData | null> {
  const [country, city] = await Promise.all([
    resolveCountryPage(countrySlug, locale),
    resolveCityPage(countrySlug, citySlug, locale),
  ]);

  if (!country || !city) {
    return null;
  }

  return buildCityServicesPage(country, city, locale);
}

export function getServiceDetailPage(
  page: ServicesPageData,
  serviceSlug: string,
  locale?: ApiLocale,
): ServiceDetailPageData | null {
  const service = page.serviceCategories.find(
    (item) => item.slug === serviceSlug,
  );

  if (!service) {
    return null;
  }

  const route = `${page.route}/${service.slug}`;
  const location = page.locationName;
  const isArabic = locale === "ar";
  const serviceLocale = isArabic ? "ar" : "en";
  const baseServiceTitle = removeTrailingServiceLocation(
    service.title,
    location,
    serviceLocale,
  );
  const serviceTitle = appendServiceLocationOnce(
    baseServiceTitle,
    location,
    serviceLocale,
  );
  const serviceDescription = collapseDuplicateServiceLocation(
    service.description,
    location,
    serviceLocale,
  );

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
      description: isArabic
        ? serviceDescription
        : `${serviceDescription}. Work with APIL Properties for clear guidance, reliable support and a smoother real estate experience in ${location}.`,
      image: page.hero.image,
      imageAlt: isArabic
        ? serviceTitle
        : `${baseServiceTitle} by APIL Properties in ${location}`,
    },
    seo: {
      title: `${serviceTitle} | APIL Properties`,
      description: isArabic
        ? serviceDescription
        : `Explore ${baseServiceTitle.toLowerCase()} with APIL Properties in ${location}. Get expert real estate support, practical guidance and clear next steps.`,
      keywords: isArabic
        ? `${baseServiceTitle} ${location}`
        : `${baseServiceTitle.toLowerCase()} ${location}, APIL Properties services, real estate services ${location}`,
    },
    breadcrumbs: [
      ...page.breadcrumbs,
      {
        label: service.title,
        href: route,
      },
    ],
    stats: isArabic
      ? []
      : [
          { label: "Client Rating", value: "4.9/5" },
          { label: "Expert Support", value: "24/7" },
          { label: "Local Experience", value: "15+ Years" },
          { label: "Response Time", value: "30 Min" },
        ],
    highlights: isArabic
      ? []
      : [
          "Dedicated APIL service advisor",
          "Transparent process from start to finish",
          "Local market guidance for better decisions",
          "Documentation and follow-up support",
        ],
    propertyTypes: isArabic
      ? []
      : [
          {
            title: "Residential Properties",
            description:
              "Apartments, villas, townhouses and family homes across key communities.",
            image: "/assets/images/property1.webp",
          },
          {
            title: "Commercial Assets",
            description:
              "Office, retail and mixed-use real estate support for investors and owners.",
            image: "/assets/images/Downtown.png",
          },
          {
            title: "Investment Portfolios",
            description:
              "Structured service guidance for landlords, buyers and long-term investors.",
            image: "/assets/images/community-project.png",
          },
          {
            title: "Special Requirements",
            description:
              "Tailored help for unique property cases, documentation and advisory needs.",
            image: "/assets/images/palmjumeirah.png",
          },
        ],
    process: isArabic
      ? []
      : [
          { step: "01", title: "Understand Requirements" },
          { step: "02", title: "Review Property Goals" },
          { step: "03", title: "Prepare Service Plan" },
          { step: "04", title: "Handle Documentation" },
          { step: "05", title: "Coordinate Execution" },
          { step: "06", title: "Report and Follow Up" },
        ],
    faqs: isArabic
      ? []
      : [
          {
            id: `${page.templateKey}-${service.slug}-faq-1`,
            question: `Does APIL offer ${baseServiceTitle.toLowerCase()} in ${location}?`,
            answer: `Yes. APIL Properties provides ${baseServiceTitle.toLowerCase()} support in ${location} with guidance tailored to your property goals.`,
          },
          {
            id: `${page.templateKey}-${service.slug}-faq-2`,
            question: "How do I get started?",
            answer:
              "Contact APIL Properties with your requirements. Our team will review your case and recommend the next steps.",
          },
          {
            id: `${page.templateKey}-${service.slug}-faq-3`,
            question: "Can the service be customized?",
            answer:
              "Yes. Service support can be adjusted based on property type, location, timeline and your real estate objective.",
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
  locale,
}: {
  countrySlug: string;
  serviceSlug: string;
  locale?: ApiLocale;
}): Promise<ServiceDetailPageData | null> {
  const page = await resolveCountryServicesPage(countrySlug, locale);

  return page ? getServiceDetailPage(page, serviceSlug) : null;
}

export async function resolveCityServiceDetailPage({
  countrySlug,
  citySlug,
  serviceSlug,
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  serviceSlug: string;
  locale?: ApiLocale;
}): Promise<ServiceDetailPageData | null> {
  const page = await resolveCityServicesPage({ countrySlug, citySlug, locale });

  return page ? getServiceDetailPage(page, serviceSlug) : null;
}

export function getCountryServicesStaticParams() {
  return getCountryPageSlugs().map((country) => ({ country }));
}

export function getCityServicesStaticParams() {
  return getCityPageStaticParams();
}

export function getCountryServiceDetailStaticParams() {
  return getCountryServicesStaticParams().flatMap(({ country }) =>
    serviceCategories.map((service) => ({
      country,
      service: service.slug,
    })),
  );
}

export function getCityServiceDetailStaticParams() {
  return getCityServicesStaticParams().flatMap(({ country, city }) =>
    serviceCategories.map((service) => ({
      country,
      city,
      service: service.slug,
    })),
  );
}
