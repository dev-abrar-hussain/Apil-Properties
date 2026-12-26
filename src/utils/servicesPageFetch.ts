import type {
  ServiceCategoryCard,
  ServiceCategoryIcon,
  ServiceCityCard,
  ServiceDetailPageData,
  ServicesPageData,
} from "@/data/services";
import type { ChartSectionApiPayload } from "@/components/charts";
import { normalizeChartSectionApiData } from "@/components/charts/chartSectionData";
import type { ICountryCitiesResponse, ICountryCityItem } from "@/types/city";
import {
  getServiceDetailPage,
  resolveCityServicesPage,
  resolveCountryServicesPage,
} from "@/data/services";
import {
  applyCommonListingContent,
  fetchCommonListingContent,
  getSeoMetadataFromCommonListing,
} from "@/utils/commonListingContent";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import { enrichQuestionsWithCategory } from "@/utils/questionsPageFetch";
import {
  appendServiceLocationOnce,
  collapseDuplicateServiceLocation,
  removeTrailingServiceLocation,
  type ServiceLocationLocale,
} from "@/utils/serviceLocationText";

interface ServicesApiItem extends ChartSectionApiPayload {
  id?: number;
  name?: string | null;
  slug?: string | null;
  country_id?: number | null;
  city_id?: number | null;
  image?: string | null;
  image_alt?: string | null;
  detail?: string | null;
  metrics?: ServiceApiMetric[] | null;
  features?: ServiceApiMetric[] | null;
  section_1?:
    | {
        title?: string | null;
        description?: string | null;
      }[]
    | {
        items?:
          | {
              title?: string | null;
              description?: string | null;
            }[]
          | null;
        bullets?: unknown[] | null;
      }
    | null;
  property_type_manages?: {
    heading?: string | null;
    items?:
      | {
          image?: string | null;
          image_alt?: string | null;
          icon?: string | null;
          icon_alt?: string | null;
          title?: string | null;
          description?: string | null;
        }[]
      | null;
  } | null;
  video?: {
    video_items?: unknown[] | null;
    video_title?: string | null;
    video_img_alt?: string | null;
    video_description?: string | null;
    video_id?: string | null;
    video_image?: string | null;
    video_duration?: string | null;
    video_uploade_date?: string | null;
  } | null;
  property_banner_detail?: {
    banner_title?: string | null;
    banner_img_alt?: string | null;
    banner_description?: string | null;
    banner_image?: string | null;
    banner_phone?: string | null;
  } | null;
  property_management_service?: PropertyManagementServiceApi | null;
  maximize_real_estate?: {
    estate_title?: string | null;
    estate_img_alt?: string | null;
    estate_description?: string | null;
    estate_image?: string | null;
  } | null;
  what_makes_apil_best?: {
    what_help_title?: string | null;
    what_help_description?: string | null;
    what_help_detail_lists?:
      | {
          title?: string | null;
          description?: string | null;
          image_name?: string | null;
          existing_image?: string | null;
          img_alt?: string | null;
        }[]
      | null;
  } | null;
  benefits_of_hiring?: {
    benefit_title?: string | null;
    benefit_description?: string | null;
    benefit_detail_lists?:
      | {
          title?: string | null;
          description?: string | null;
          image_name?: string | null;
          existing_image?: string | null;
          img_alt?: string | null;
        }[]
      | null;
  } | null;
  our_process?: {
    process_title?: string | null;
    process_img_alt?: string | null;
    process_description?: string | null;
    process_image?: string | null;
    process_items?: unknown[] | null;
  } | null;
  why_need_apil_service?: {
    need_service_title?: string | null;
    need_service_img_alt?: string | null;
    need_service_description?: string | null;
    need_service_image?: string | null;
  } | null;
  why_apil?: {
    why_apil_title?: string | null;
    why_apil_img_alt?: string | null;
    why_apil_description?: string | null;
    why_apil_image?: string | null;
  } | null;
  seo_data?: {
    meta_title?: string | null;
    meta_keyword?: string | null;
    meta_description?: string | null;
  } | null;
  faqs?:
    | {
        id?: number | string | null;
        question?: string | null;
        answer?: string | null;
      }[]
    | null;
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
  properties?: any[] | null;
  questions?: any[] | null;
}

interface PropertyManagementServiceSectionApi {
  service_title?: string | null;
  service_img_alt?: string | null;
  service_description?: string | null;
  service_highlight_text?: string | null;
  service_image?: string | null;
  service_items?: unknown[] | null;
  service_video_id?: string | null;
}

type PropertyManagementServiceApi = PropertyManagementServiceSectionApi & {
  items?: PropertyManagementServiceSectionApi[] | null;
};

interface ServiceApiMetric {
  icon?: string | null;
  icon_alt?: string | null;
  value?: string | null;
  label?: string | null;
}

interface ServicesApiResponse {
  data?: ServicesApiItem[];
}

interface ServiceDetailApiResponse {
  data?: ServicesApiItem | null;
}

const SERVICE_CITY_FALLBACK_IMAGE = "/assets/images/CommunityImage.png";

function getCleanString(value?: unknown) {
  if (typeof value !== "string") return undefined;

  const cleanValue = value.trim();
  return cleanValue ? cleanValue : undefined;
}

function normalizeSlug(value?: string | null) {
  return getCleanString(value)?.toLowerCase();
}

function stripHtmlToText(value?: string | null) {
  if (!value) return undefined;

  return (
    value
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim() || undefined
  );
}

function sanitizeHtml(value?: unknown) {
  const html = getCleanString(value);

  if (!html) return undefined;

  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/<p\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "")
    .trim();
}

function getLocalizedString(value?: unknown) {
  if (typeof value === "string") return getCleanString(value);

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return (
      getCleanString(record.en) ||
      getCleanString(record.value) ||
      getCleanString(record.title) ||
      getCleanString(record.name) ||
      getCleanString(record.label) ||
      getCleanString(record.list_name) ||
      getCleanString(record.description)
    );
  }

  return undefined;
}

function getAssetUrl(path?: string | null) {
  const cleanPath = getCleanString(path);
  if (!cleanPath) return undefined;
  if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://"))
    return cleanPath;
  if (cleanPath.startsWith("/")) return cleanPath;
  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, "");
  return baseUrl ? `${baseUrl}/${cleanPath}` : undefined;
}

function truncate(value: string, maxLength = 150) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength).trim()}...`;
}

function mapTextItems(items?: unknown[] | null) {
  if (!items?.length) return [];

  return items.reduce<string[]>((mapped, item) => {
    const value = getLocalizedString(item);

    if (value) {
      mapped.push(value);
    }

    return mapped;
  }, []);
}

function mapMetrics(items?: ServiceApiMetric[] | null) {
  if (!items?.length) return [];

  return items.reduce<
    Array<{ label: string; value: string; icon?: string; iconAlt?: string }>
  >((mapped, item) => {
    const label = getCleanString(item.label);
    const value = getCleanString(item.value);

    if (!label || !value) return mapped;

    mapped.push({
      label,
      value,
      ...(getAssetUrl(item.icon) ? { icon: getAssetUrl(item.icon) } : {}),
      ...(getCleanString(item.icon_alt)
        ? { iconAlt: getCleanString(item.icon_alt) }
        : {}),
    });

    return mapped;
  }, []);
}

function mapApiFaqs(faqs?: ServicesApiItem["faqs"]) {
  if (!faqs?.length) return [];

  return faqs.reduce<ServiceDetailPageData["faqs"]>((items, faq, index) => {
    const question = getCleanString(faq.question);
    const answer = getCleanString(faq.answer);

    if (!question || !answer) return items;

    items.push({
      id: faq.id ?? `service-faq-${index}`,
      question,
      answer,
    });

    return items;
  }, []);
}

function mapPropertyTypes(
  items?: NonNullable<
    NonNullable<ServicesApiItem["property_type_manages"]>["items"]
  >,
) {
  if (!items?.length) return [];

  return items.reduce<ServiceDetailPageData["propertyTypes"]>(
    (mapped, item) => {
      const title = getCleanString(item.title);
      const description = getCleanString(item.description);

      if (!title || !description) return mapped;

      mapped.push({
        title,
        description,
        image: getAssetUrl(item.image) || "/assets/images/property1.webp",
        ...(getCleanString(item.image_alt)
          ? { imageAlt: getCleanString(item.image_alt) }
          : {}),
        ...(getAssetUrl(item.icon) ? { icon: getAssetUrl(item.icon) } : {}),
        ...(getCleanString(item.icon_alt)
          ? { iconAlt: getCleanString(item.icon_alt) }
          : {}),
      });

      return mapped;
    },
    [],
  );
}

function getFirstSection(sections?: ServicesApiItem["section_1"]) {
  const items = Array.isArray(sections) ? sections : sections?.items || [];
  const section = items.find(
    (item) => getCleanString(item.title) || getCleanString(item.description),
  );

  if (!section) return undefined;

  return {
    title: getCleanString(section.title),
    description: getCleanString(section.description),
  };
}

function mapSectionBullets(sections?: ServicesApiItem["section_1"]) {
  if (!sections || Array.isArray(sections)) return [];

  return mapTextItems(sections.bullets);
}

function mapVideoItems(video?: ServicesApiItem["video"]) {
  return mapTextItems(video?.video_items);
}

function getServiceContentSections(
  service?: ServicesApiItem["property_management_service"],
) {
  if (!service) return [];

  const sections =
    Array.isArray(service.items) && service.items.length
      ? service.items
      : [service];

  return sections.filter((section) => {
    if (!section) return false;

    return Boolean(
      getCleanString(section.service_title) ||
      sanitizeHtml(section.service_description) ||
      getAssetUrl(section.service_image) ||
      getCleanString(section.service_img_alt) ||
      getCleanString(section.service_highlight_text) ||
      mapTextItems(section.service_items).length,
    );
  });
}

function mapServiceItems(
  service?: ServicesApiItem["property_management_service"],
) {
  return getServiceContentSections(service).flatMap((section) =>
    mapTextItems(section.service_items),
  );
}

function mapServiceContents(
  service?: ServicesApiItem["property_management_service"],
) {
  return getServiceContentSections(service)
    .map((section) => ({
      title: getCleanString(section.service_title),
      description: sanitizeHtml(section.service_description),
      image: getAssetUrl(section.service_image),
      imageAlt: getCleanString(section.service_img_alt),
    }))
    .filter((section) =>
      Boolean(
        section.title ||
        section.description ||
        section.image ||
        section.imageAlt,
      ),
    );
}

function mapProcessItems(items?: unknown[] | null) {
  if (!items?.length) return [];

  return items.reduce<ServiceDetailPageData["process"]>(
    (mapped, item, index) => {
      if (!item || typeof item !== "object") {
        const title = getLocalizedString(item);

        if (title) {
          mapped.push({
            step: String(index + 1).padStart(2, "0"),
            title,
          });
        }

        return mapped;
      }

      const record = item as Record<string, unknown>;
      const title =
        getLocalizedString(record.title) ||
        getLocalizedString(record.name) ||
        getLocalizedString(record.label) ||
        getLocalizedString(record.list_name);

      if (!title) return mapped;

      const description =
        sanitizeHtml(record.description) ||
        getLocalizedString(record.detail) ||
        getLocalizedString(record.content);
      const image = getAssetUrl(
        getLocalizedString(record.existing_image) ||
          getLocalizedString(record.image_name) ||
          getLocalizedString(record.image) ||
          getLocalizedString(record.icon),
      );
      const imageAlt =
        getLocalizedString(record.img_alt) ||
        getLocalizedString(record.image_alt) ||
        getLocalizedString(record.icon_alt);

      mapped.push({
        step:
          getLocalizedString(record.step) || String(index + 1).padStart(2, "0"),
        title,
        ...(description ? { description } : {}),
        ...(image ? { image } : {}),
        ...(imageAlt ? { imageAlt } : {}),
      });

      return mapped;
    },
    [],
  );
}

function mapProcessSection(item?: ServicesApiItem["our_process"]) {
  if (!item) return undefined;

  const title = getCleanString(item.process_title);
  const description = sanitizeHtml(item.process_description);
  const image = getAssetUrl(item.process_image);
  const imageAlt = getCleanString(item.process_img_alt);

  if (!title && !description && !image && !imageAlt) return undefined;

  return {
    title,
    description,
    image,
    imageAlt,
  };
}

function mapBestSection(item?: ServicesApiItem["what_makes_apil_best"]) {
  const title = getCleanString(item?.what_help_title);
  const description = sanitizeHtml(item?.what_help_description);
  const items = (item?.what_help_detail_lists || []).reduce<
    NonNullable<ServiceDetailPageData["bestSection"]>["items"]
  >((mapped, listItem) => {
    const itemTitle = getCleanString(listItem.title);

    if (!itemTitle) return mapped;

    mapped.push({
      title: itemTitle,
      ...(sanitizeHtml(listItem.description)
        ? { description: sanitizeHtml(listItem.description) }
        : {}),
      ...(getAssetUrl(listItem.existing_image || listItem.image_name)
        ? { image: getAssetUrl(listItem.existing_image || listItem.image_name) }
        : {}),
      ...(getCleanString(listItem.img_alt)
        ? { imageAlt: getCleanString(listItem.img_alt) }
        : {}),
    });

    return mapped;
  }, []);

  if (!title && !description && !items.length) return undefined;

  return {
    title,
    description,
    items,
  };
}

function mapBenefitsSection(item?: ServicesApiItem["benefits_of_hiring"]) {
  const title = getCleanString(item?.benefit_title);
  const description = sanitizeHtml(item?.benefit_description);
  const items = (item?.benefit_detail_lists || []).reduce<
    NonNullable<ServiceDetailPageData["benefitsSection"]>["items"]
  >((mapped, listItem) => {
    const itemTitle = getCleanString(listItem.title);

    if (!itemTitle) return mapped;

    mapped.push({
      title: itemTitle,
      ...(sanitizeHtml(listItem.description)
        ? { description: sanitizeHtml(listItem.description) }
        : {}),
      ...(getAssetUrl(listItem.existing_image || listItem.image_name)
        ? { image: getAssetUrl(listItem.existing_image || listItem.image_name) }
        : {}),
      ...(getCleanString(listItem.img_alt)
        ? { imageAlt: getCleanString(listItem.img_alt) }
        : {}),
    });

    return mapped;
  }, []);

  if (!title && !description && !items.length) return undefined;

  return {
    title,
    description,
    items,
  };
}

function getServiceIcon(slug?: string, name?: string): ServiceCategoryIcon {
  const source = `${slug || ""} ${name || ""}`.toLowerCase();

  if (source.includes("mortgage")) return "mortgage-services";
  if (source.includes("golden") || source.includes("visa"))
    return "golden-visa";
  if (source.includes("conveyancing")) return "conveyancing";
  if (source.includes("holiday")) return "holiday-homes";
  if (source.includes("investment") || source.includes("asset"))
    return "investment-advisory";

  return "property-management";
}

function buildServicesEndpoint({
  countrySlug,
  citySlug,
  serviceSlug,
}: {
  countrySlug: string;
  citySlug?: string;
  serviceSlug?: string;
}) {
  const params = new URLSearchParams();
  params.set("filter[country.slug]", countrySlug);

  if (citySlug) {
    params.set("filter[city.slug]", citySlug);
  }

  if (serviceSlug) {
    params.set("filter[slug]", serviceSlug);
  }

  return `services?${params.toString()}`;
}

function mapApiServicesToCards(
  response: ServicesApiResponse | null,
  route: string,
  locale?: ApiLocale,
): ServiceCategoryCard[] {
  if (!response?.data?.length) return [];

  return response.data.reduce<ServiceCategoryCard[]>((items, item) => {
    const rawTitle = getCleanString(item.name);
    const slug = getCleanString(item.slug);
    const locationName =
      getCleanString(item.city?.name) || getCleanString(item.country?.name);
    const serviceLocale: ServiceLocationLocale = locale === "ar" ? "ar" : "en";
    const title =
      rawTitle && locationName
        ? collapseDuplicateServiceLocation(
            rawTitle,
            locationName,
            serviceLocale,
          )
        : rawTitle;

    if (!title || !slug) return items;

    const rawDescription =
      stripHtmlToText(item.detail) ||
      (locale === "ar"
        ? "خدمات عقارية متخصصة من APIL Properties."
        : "Expert real estate service support from APIL Properties.");
    const description = locationName
      ? collapseDuplicateServiceLocation(
          rawDescription,
          locationName,
          serviceLocale,
        )
      : rawDescription;

    items.push({
      title,
      slug,
      href: `${route}/${slug}`,
      description: truncate(description),
      icon: getServiceIcon(slug, title),
    });

    return items;
  }, []);
}

function isServiceItemForScope(
  item: ServicesApiItem,
  page: ServicesPageData,
  serviceSlug?: string,
) {
  const itemCountrySlug = normalizeSlug(item.country?.slug);
  const itemCitySlug = normalizeSlug(item.city?.slug);
  const itemServiceSlug = normalizeSlug(item.slug);
  const requestedCountrySlug = normalizeSlug(page.countrySlug);
  const requestedCitySlug = normalizeSlug(page.citySlug);
  const requestedServiceSlug = normalizeSlug(serviceSlug);

  if (
    requestedCountrySlug &&
    itemCountrySlug &&
    itemCountrySlug !== requestedCountrySlug
  ) {
    return false;
  }

  if (requestedCitySlug) {
    if (itemCitySlug !== requestedCitySlug) return false;
  } else if (itemCitySlug) {
    return false;
  }

  if (
    requestedServiceSlug &&
    itemServiceSlug &&
    itemServiceSlug !== requestedServiceSlug
  ) {
    return false;
  }

  return true;
}

function filterServicesResponseByScope(
  response: ServicesApiResponse | null,
  page: ServicesPageData,
  serviceSlug?: string,
): ServicesApiResponse | null {
  if (!response?.data?.length) return response;

  return {
    ...response,
    data: response.data.filter((item) =>
      isServiceItemForScope(item, page, serviceSlug),
    ),
  };
}

async function fetchServicesResponse(
  page: ServicesPageData,
  locale?: ApiLocale,
) {
  try {
    return await CachedFetch<ServicesApiResponse>(
      buildServicesEndpoint({
        countrySlug: page.countrySlug,
        citySlug: page.citySlug,
      }),
      0,
      locale,
    );
  } catch (error) {
    console.error("Error fetching services list:", error);
    return null;
  }
}

async function fetchServicesCommonContent(
  page: ServicesPageData,
  locale?: ApiLocale,
) {
  return fetchCommonListingContent({
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    hub: "services",
    locale,
  });
}

async function fetchServiceCards(page: ServicesPageData, locale?: ApiLocale) {
  return mapApiServicesToCards(
    filterServicesResponseByScope(
      await fetchServicesResponse(page, locale),
      page,
    ),
    page.route,
    locale,
  );
}

function isCityForCountry(item: ICountryCityItem, countrySlug: string) {
  if (!item.country?.slug) return true;
  return item.country.slug.toLowerCase() === countrySlug.toLowerCase();
}

function mapCityImageData(
  response: ICountryCitiesResponse | null,
  countrySlug: string,
) {
  const map = new Map<
    string,
    { image: string; imageAlt: string; name: string }
  >();

  (response?.data || []).forEach((city) => {
    const slug = getCleanString(city.slug);
    const name = getCleanString(city.name);

    if (!slug || !name || !isCityForCountry(city, countrySlug)) return;

    map.set(slug, {
      name,
      image:
        getAssetUrl(city.explore_more_property?.explore_more_property_image) ||
        SERVICE_CITY_FALLBACK_IMAGE,
      imageAlt:
        getCleanString(
          city.explore_more_property?.explore_more_property_img_alt,
        ) || `${name} services`,
    });
  });

  return map;
}

async function fetchCitiesForServiceCards(locale?: ApiLocale) {
  try {
    return await CachedFetch<ICountryCitiesResponse>(
      "cities?per_page=500",
      0,
      locale,
    );
  } catch (error) {
    console.error("Error fetching service city cards:", error);
    return null;
  }
}

async function fetchCountryServiceCityCards(
  page: ServicesPageData,
  servicesResponse: ServicesApiResponse | null,
  locale?: ApiLocale,
): Promise<ServiceCityCard[]> {
  if (page.citySlug || !servicesResponse?.data?.length) return [];

  const cityServices = new Map<
    string,
    { name: string; serviceNames: string[] }
  >();

  servicesResponse.data.forEach((service) => {
    const citySlug = getCleanString(service.city?.slug);
    const cityName = getCleanString(service.city?.name);
    const serviceName = getCleanString(service.name);

    if (!citySlug || !cityName || !serviceName) return;

    const current = cityServices.get(citySlug) || {
      name: cityName,
      serviceNames: [],
    };

    if (!current.serviceNames.includes(serviceName)) {
      current.serviceNames.push(serviceName);
    }

    cityServices.set(citySlug, current);
  });

  if (!cityServices.size) return [];

  const countryRoute = page.route.replace(/\/services\/?$/, "");
  const cityImageData = mapCityImageData(
    await fetchCitiesForServiceCards(locale),
    page.countrySlug,
  );

  return Array.from(cityServices.entries()).map(([slug, city]) => {
    const cityData = cityImageData.get(slug);
    const cityName = cityData?.name || city.name;
    const servicesCount = city.serviceNames.length;

    return {
      title: `Services in ${cityName}`,
      href: `${countryRoute}/${slug}/services`,
      image: cityData?.image || SERVICE_CITY_FALLBACK_IMAGE,
      imageAlt: cityData?.imageAlt || `${cityName} services`,
      servicesCount: `${servicesCount} ${servicesCount === 1 ? "Service" : "Services"}`,
      featuredService: city.serviceNames[0] || "APIL Services",
    };
  });
}

async function fetchServiceDetailItem(
  page: ServicesPageData,
  serviceSlug: string,
  locale?: ApiLocale,
) {
  try {
    const response = await CachedFetch<ServicesApiResponse>(
      buildServicesEndpoint({
        countrySlug: page.countrySlug,
        citySlug: page.citySlug,
        serviceSlug,
      }),
      0,
      locale,
    );
    const scopedResponse = filterServicesResponseByScope(
      response,
      page,
      serviceSlug,
    );
    const scopedListItem = scopedResponse?.data?.[0] || null;

    if (!scopedListItem) {
      return null;
    }

    try {
      const detailResponse = await CachedFetch<ServiceDetailApiResponse>(
        `services/${encodeURIComponent(serviceSlug)}`,
        0,
        locale,
      );
      const detailItem = detailResponse?.data || null;

      if (
        !detailItem ||
        !isServiceItemForScope(detailItem, page, serviceSlug)
      ) {
        return scopedListItem;
      }

      return {
        ...scopedListItem,
        ...detailItem,
      };
    } catch (error) {
      console.error("Error fetching complete service detail:", error);
      return scopedListItem;
    }
  } catch (error) {
    console.error("Error fetching service detail:", error);
    return null;
  }
}

function mergeServiceCards(
  serviceCards: ServiceCategoryCard[],
  detailServiceCards: ServiceCategoryCard[],
) {
  if (!serviceCards.length) return detailServiceCards;
  if (!detailServiceCards.length) return serviceCards;

  const mergedCards = [...serviceCards];
  const existingSlugs = new Set(mergedCards.map((card) => card.slug));

  detailServiceCards.forEach((card) => {
    if (!existingSlugs.has(card.slug)) {
      mergedCards.push(card);
      existingSlugs.add(card.slug);
    }
  });

  return mergedCards;
}

function getServiceDetailFallbackCard(
  page: ServicesPageData,
  serviceSlug: string,
  item: ServicesApiItem,
): ServiceCategoryCard | null {
  const icon = getServiceIcon(item.slug || serviceSlug, item.name || undefined);
  const matchingService = page.serviceCategories.find(
    (service) => service.slug === serviceSlug || service.icon === icon,
  );

  if (!matchingService) return null;

  return {
    ...matchingService,
    slug: serviceSlug,
    href: `${page.route}/${serviceSlug}`,
  };
}

function applyServiceDetailItem(
  detailPage: ServiceDetailPageData,
  item: ServicesApiItem | null,
): ServiceDetailPageData {
  if (!item) return detailPage;

  const serviceLocale: ServiceLocationLocale = detailPage.route.startsWith(
    "/ar/",
  )
    ? "ar"
    : "en";
  const locationName = detailPage.locationName;
  const rawTitle = getCleanString(item.name);
  const title = rawTitle
    ? collapseDuplicateServiceLocation(rawTitle, locationName, serviceLocale)
    : undefined;
  const baseTitle = title
    ? removeTrailingServiceLocation(title, locationName, serviceLocale)
    : undefined;
  const slug = getCleanString(item.slug);
  const banner = item.property_banner_detail;
  const detailHtml =
    sanitizeHtml(banner?.banner_description) || sanitizeHtml(item.detail);
  const rawDetailText =
    stripHtmlToText(banner?.banner_description) || stripHtmlToText(item.detail);
  const detailText = rawDetailText
    ? collapseDuplicateServiceLocation(
        rawDetailText,
        locationName,
        serviceLocale,
      )
    : undefined;
  const rawBannerTitle = getCleanString(banner?.banner_title);
  const bannerTitle = rawBannerTitle
    ? collapseDuplicateServiceLocation(
        rawBannerTitle,
        locationName,
        serviceLocale,
      )
    : undefined;
  const image = getAssetUrl(banner?.banner_image) || getAssetUrl(item.image);
  const sectionOne = getFirstSection(item.section_1);
  const propertyTypes = mapPropertyTypes(
    item.property_type_manages?.items || undefined,
  );
  const faqs = mapApiFaqs(item.faqs);
  const stats = mapMetrics(item.metrics);
  const featureStats = mapMetrics(item.features);
  const serviceContents = mapServiceContents(item.property_management_service);
  const estateDescription = sanitizeHtml(
    item.maximize_real_estate?.estate_description,
  );
  const bestSection = mapBestSection(item.what_makes_apil_best);
  const benefitsSection = mapBenefitsSection(item.benefits_of_hiring);
  const apiHighlights = [
    ...mapSectionBullets(item.section_1),
    ...mapVideoItems(item.video),
    ...mapServiceItems(item.property_management_service),
  ];
  const processSection = mapProcessSection(item.our_process);
  const processItems = mapProcessItems(item.our_process?.process_items);
  const chartSection = normalizeChartSectionApiData(item);

  return {
    ...detailPage,
    service: {
      ...detailPage.service,
      ...(title ? { title } : {}),
      ...(slug
        ? { slug, href: `${detailPage.route.replace(/\/[^/]+$/, "")}/${slug}` }
        : {}),
      ...(detailText ? { description: truncate(detailText, 220) } : {}),
      icon: getServiceIcon(slug, title),
    },
    hero: {
      ...detailPage.hero,
      ...(bannerTitle || title
        ? {
            title:
              bannerTitle ||
              appendServiceLocationOnce(
                baseTitle || title || "",
                locationName,
                serviceLocale,
              ),
          }
        : {}),
      ...(detailText ? { description: truncate(detailText, 260) } : {}),
      ...(image ? { image } : {}),
      ...(getCleanString(banner?.banner_img_alt) ||
      getCleanString(item.image_alt)
        ? {
            imageAlt:
              getCleanString(banner?.banner_img_alt) ||
              getCleanString(item.image_alt) ||
              detailPage.hero.imageAlt,
          }
        : {}),
    },
    seo: {
      ...detailPage.seo,
      ...(getCleanString(item.seo_data?.meta_title) || title
        ? {
            title: getCleanString(item.seo_data?.meta_title)
              ? collapseDuplicateServiceLocation(
                  getCleanString(item.seo_data?.meta_title) || "",
                  locationName,
                  serviceLocale,
                )
              : `${appendServiceLocationOnce(
                  baseTitle || title || "",
                  locationName,
                  serviceLocale,
                )} | APIL Properties`,
          }
        : {}),
      ...(getCleanString(item.seo_data?.meta_description) || detailText
        ? {
            description: getCleanString(item.seo_data?.meta_description)
              ? collapseDuplicateServiceLocation(
                  getCleanString(item.seo_data?.meta_description) || "",
                  locationName,
                  serviceLocale,
                )
              : truncate(detailText || "", 160),
          }
        : {}),
      ...(getCleanString(item.seo_data?.meta_keyword) || title
        ? {
            keywords:
              getCleanString(item.seo_data?.meta_keyword) ||
              `${baseTitle?.toLowerCase()} ${locationName}, APIL Properties services`,
          }
        : {}),
    },
    breadcrumbs: title
      ? [
          ...detailPage.breadcrumbs.slice(0, -1),
          {
            label: title,
            href: slug
              ? `${detailPage.route.replace(/\/[^/]+$/, "")}/${slug}`
              : detailPage.route,
          },
        ]
      : detailPage.breadcrumbs,
    ...(detailHtml ? { detailHtml } : {}),
    stats,
    featureStats,
    ...(sectionOne ? { sectionOne } : {}),
    highlights: apiHighlights,
    ...(item.video
      ? {
          overviewVideo: {
            title: getCleanString(item.video.video_title),
            image: getAssetUrl(item.video.video_image),
            imageAlt: getCleanString(item.video.video_img_alt),
            videoId: getCleanString(item.video.video_id),
            description: getCleanString(item.video.video_description),
            duration: getCleanString(item.video.video_duration),
            uploadDate: getCleanString(item.video.video_uploade_date),
          },
        }
      : {}),
    ...(processSection ? { processSection } : {}),
    process: processItems,
    ...(serviceContents.length
      ? {
          serviceContent: serviceContents[0],
          serviceContents,
        }
      : {}),
    ...(item.maximize_real_estate
      ? {
          estateContent: {
            title: getCleanString(item.maximize_real_estate.estate_title),
            description: estateDescription,
            image: getAssetUrl(item.maximize_real_estate.estate_image),
            imageAlt: getCleanString(item.maximize_real_estate.estate_img_alt),
          },
        }
      : {}),
    ...(bestSection ? { bestSection } : {}),
    ...(benefitsSection ? { benefitsSection } : {}),
    ...(getCleanString(item.property_type_manages?.heading)
      ? {
          propertyTypesHeading: getCleanString(
            item.property_type_manages?.heading,
          ),
        }
      : {}),
    propertyTypes,
    faqs,
    ...(item.properties ? { properties: item.properties } : {}),
    ...(item.questions ? { questions: item.questions } : {}),
    ...(item.country ? { country: item.country } : {}),
    ...(item.city ? { city: item.city } : {}),
    ...chartSection,
  };
}

export async function fetchServicesApiPage(
  page: ServicesPageData | null,
  locale?: ApiLocale,
) {
  if (!page) return null;

  const [content, servicesResponse] = await Promise.all([
    fetchServicesCommonContent(page, locale),
    fetchServicesResponse(page, locale),
  ]);
  const scopedServicesResponse = filterServicesResponseByScope(
    servicesResponse,
    page,
  );
  const appliedPage = applyCommonListingContent(page, content);

  if (!content.apiContentBacked) {
    return {
      ...appliedPage,
      faqs: [],
      cityCards: [],
      serviceCategories: [],
    };
  }

  const [cityCards] = await Promise.all([
    fetchCountryServiceCityCards(page, servicesResponse, locale),
  ]);
  const serviceCards = mapApiServicesToCards(
    scopedServicesResponse,
    page.route,
    locale,
  );

  return {
    ...appliedPage,
    faqs: appliedPage.faqs,
    cityCards,
    serviceCategories: serviceCards,
  };
}

export async function fetchCountryServicesApiPage(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const page = await resolveCountryServicesPage(countrySlug, locale);

  return fetchServicesApiPage(page, locale);
}

export async function fetchCityServicesApiPage({
  countrySlug,
  citySlug,
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  locale?: ApiLocale;
}) {
  const page = await resolveCityServicesPage({ countrySlug, citySlug, locale });

  return fetchServicesApiPage(page, locale);
}

async function fetchServiceDetailApiPage(
  page: ServicesPageData | null,
  serviceSlug: string,
  locale?: ApiLocale,
) {
  if (!page) return null;

  const [serviceCards, detailItem] = await Promise.all([
    fetchServiceCards(page, locale),
    fetchServiceDetailItem(page, serviceSlug, locale),
  ]);
  const detailServiceCards = mapApiServicesToCards(
    detailItem ? { data: [detailItem] } : null,
    page.route,
    locale,
  );

  if (!detailItem) {
    return null;
  }

  if (detailItem.questions && detailItem.questions.length > 0) {
    try {
      detailItem.questions = await enrichQuestionsWithCategory(
        detailItem.questions as any,
        locale,
      );
    } catch {
      // ignore
    }
  }

  const fallbackCard = getServiceDetailFallbackCard(
    page,
    serviceSlug,
    detailItem,
  );
  const resolvedDetailServiceCards = detailServiceCards.length
    ? detailServiceCards
    : fallbackCard
      ? [fallbackCard]
      : [];
  const apiServiceCards = mergeServiceCards(
    serviceCards,
    resolvedDetailServiceCards,
  );
  const apiPage = {
    ...page,
    serviceCategories: apiServiceCards,
  };
  const baseDetailPage = getServiceDetailPage(apiPage, serviceSlug, locale);

  return baseDetailPage
    ? applyServiceDetailItem(baseDetailPage, detailItem)
    : null;
}

export async function fetchCountryServiceDetailApiPage({
  countrySlug,
  serviceSlug,
  locale,
}: {
  countrySlug: string;
  serviceSlug: string;
  locale?: ApiLocale;
}) {
  const page = await resolveCountryServicesPage(countrySlug, locale);

  return fetchServiceDetailApiPage(page, serviceSlug, locale);
}

export async function fetchCityServiceDetailApiPage({
  countrySlug,
  citySlug,
  serviceSlug,
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  serviceSlug: string;
  locale?: ApiLocale;
}) {
  const page = await resolveCityServicesPage({ countrySlug, citySlug, locale });

  return fetchServiceDetailApiPage(page, serviceSlug, locale);
}

export { getSeoMetadataFromCommonListing as getServicesSeoMetadata };
