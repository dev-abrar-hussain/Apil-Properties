import Link from "next/link";
import type {
  ListingNavigationApiResponse,
  PropertyCommunitiesContext,
  RecommendedLocationItem,
  RecommendedSearchItem,
} from "@/types/propertyCommunities";
import {
  PropertyCommunitiesExpandableGrid,
  PropertyCommunitiesFooterExpansionProvider,
} from "@/components/apil-ui/shared/PropertyCommunitiesFooterExpansion";
import { formatArabicNumber } from "@/utils/arabicFormat";

interface PropertyCommunitiesFooterSectionProps {
  data?: ListingNavigationApiResponse | null;
  context: PropertyCommunitiesContext;
  enabled?: boolean;
  locale?: "en" | "ar";
}

function capitalize(str?: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatTransactionText(type?: string): string {
  if (!type) return "for sale";
  if (type === "sale") return "for sale";
  if (type === "resale") return "for resale";
  if (type === "offplan") return "off plan";
  return `for ${type}`;
}

function formatLocationTitle(slug?: string): string {
  if (!slug) return "";
  return slug
    .split("-")
    .map((w) => capitalize(w))
    .join(" ");
}

function formatBedroomTitle(slug?: string): string {
  const normalized = normalizeRecommendedSearchValue(slug);
  if (!normalized) return "";
  if (normalized === "studio" || normalized === "studio-bedroom") {
    return "Studio";
  }

  const bedroomMatch = normalized.match(/^(\d+)-bedroom$/);
  if (bedroomMatch) return `${bedroomMatch[1]}-Bedroom`;

  return formatLocationTitle(normalized);
}

function formatArabicBedroomTitle(slug?: string): string {
  const normalized = normalizeRecommendedSearchValue(slug);
  if (!normalized) return "";
  if (normalized === "studio" || normalized === "studio-bedroom") {
    return "استوديو";
  }

  const bedroomMatch = normalized.match(/^(\d+)-bedroom$/);
  if (!bedroomMatch) return normalized;

  const bedroomCount = Number(bedroomMatch[1]);
  if (bedroomCount === 1) return "غرفة نوم واحدة";
  if (bedroomCount === 2) return "غرفتي نوم";
  return `${bedroomCount} غرف نوم`;
}

function cleanArabicLocationName(name?: string): string {
  return (name || "").replace(/^عقارات للبيع في\s+/u, "").trim();
}

function formatPropertyCount(count: number): string {
  return formatArabicNumber(count);
}

function normalizeRecommendedSearchValue(value?: string): string {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type ResolvedRecommendedSearch = RecommendedSearchItem & {
  targetCategorySlug: string;
  bedroomSlug: string;
};

function isRecommendedSearchItem(
  item: RecommendedSearchItem | RecommendedLocationItem,
): item is RecommendedSearchItem {
  return (
    typeof (item as RecommendedSearchItem).bedroom === "string" &&
    Boolean((item as RecommendedSearchItem).bedroom.trim()) &&
    typeof item.label === "string" &&
    Boolean(item.label.trim())
  );
}

function isRecommendedLocationItem(
  item: RecommendedSearchItem | RecommendedLocationItem,
): item is RecommendedLocationItem {
  return (
    typeof (item as RecommendedLocationItem).name === "string" &&
    Boolean((item as RecommendedLocationItem).name.trim()) &&
    typeof (item as RecommendedLocationItem).slug === "string" &&
    Boolean((item as RecommendedLocationItem).slug.trim())
  );
}

export default async function PropertyCommunitiesFooterSection({
  data,
  context,
  enabled = true,
  locale = "ar",
}: PropertyCommunitiesFooterSectionProps) {
  const isArabic = locale === "ar";
  const routePrefix = isArabic ? "/ar" : "";
  const {
    countrySlug = "uae",
    citySlug,
    communitySlug,
    transactionType,
    categorySlug,
    bedroomSlug,
    locationName,
    categoryName,
    isCommunityPage,
    developerSlug,
  } = context;

  if (!enabled || !data) return null;

  // Use communities if returned (community/city level), fallback to locations
  const rawCommunities = data.communities || [];
  const rawLocations = data.locations || [];
  const rawDevelopers = data.developers || [];
  const rawRecommendedLocations: RecommendedLocationItem[] = (
    data.recommended_searches || []
  ).filter(isRecommendedLocationItem);
  const useRecommendedLocationsAsPrimary =
    !citySlug &&
    !communitySlug &&
    rawCommunities.length === 0 &&
    rawLocations.length === 0;
  const navigationLocations = rawLocations.length
    ? rawLocations
    : useRecommendedLocationsAsPrimary
      ? rawRecommendedLocations
      : [];
  const recommendedLocationSearches =
    !citySlug && !communitySlug && rawLocations.length > 0
      ? rawRecommendedLocations
      : [];

  // Filter out current community if on a community page and items without a valid slug
  const communities = (
    rawCommunities.length > 0 ? rawCommunities : navigationLocations
  ).filter((item) => {
    if (!item.slug || typeof item.slug !== "string" || !item.slug.trim()) {
      return false;
    }
    if (
      communitySlug &&
      item.slug.toLowerCase() === communitySlug.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  const developers = rawDevelopers.filter((item) => {
    if (!item.slug || typeof item.slug !== "string" || !item.slug.trim()) {
      return false;
    }
    if (
      developerSlug &&
      item.slug.toLowerCase() === developerSlug.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  const nearbyAreas = (rawCommunities.length > 0 ? rawLocations : []).filter(
    (item) => item.slug && typeof item.slug === "string" && item.slug.trim(),
  );

  const categories = (data.categories || []).filter(
    (item) => item.slug && typeof item.slug === "string" && item.slug.trim(),
  );
  const usefulLinks = data.useful_links || [];
  const recommendedSearchCandidates = (data.recommended_searches || []).filter(
    isRecommendedSearchItem,
  );
  const seenRecommendedRoutes = new Set<string>();
  const recommendedSearches = recommendedSearchCandidates.reduce<
    ResolvedRecommendedSearch[]
  >((items, item) => {
    const targetCategorySlug = categorySlug || item.category_slug?.trim();
    const bedroomValue = normalizeRecommendedSearchValue(
      item.bedroom_slug || item.bedroom,
    );

    if (!targetCategorySlug || !bedroomValue) return items;

    const targetBedroomSlug = item.bedroom_slug
      ? bedroomValue
      : bedroomValue.endsWith("-bedroom") || bedroomValue === "studio"
        ? bedroomValue
        : `${bedroomValue}-bedroom`;

    if (
      bedroomSlug &&
      normalizeRecommendedSearchValue(bedroomSlug) === targetBedroomSlug
    ) {
      return items;
    }

    const routeKey = `${targetCategorySlug}/${targetBedroomSlug}`;

    if (seenRecommendedRoutes.has(routeKey)) return items;

    seenRecommendedRoutes.add(routeKey);

    items.push({
      ...item,
      targetCategorySlug,
      bedroomSlug: targetBedroomSlug,
    });

    return items;
  }, []);

  const hasCommunities = communities.length > 0;
  const hasNearby = nearbyAreas.length > 0;
  const hasCategories = categories.length > 0;
  const hasUsefulLinks = usefulLinks.length > 0;
  const hasDevelopers = developers.length > 0;
  const hasRecommendedLocationSearches = recommendedLocationSearches.length > 0;
  const hasRecommendedSearches = Boolean(
    citySlug && recommendedSearches.length,
  );

  if (
    !hasCommunities &&
    !hasNearby &&
    !hasCategories &&
    !hasUsefulLinks &&
    !hasDevelopers &&
    !hasRecommendedLocationSearches &&
    !hasRecommendedSearches
  ) {
    return null;
  }

  const transactionText = formatTransactionText(transactionType);
  const localizedCategory =
    categoryName?.trim() || (isArabic ? "عقارات" : "Properties");
  const bedroomTitle = isArabic
    ? formatArabicBedroomTitle(bedroomSlug)
    : formatBedroomTitle(bedroomSlug);
  const bedroomCategory = bedroomTitle
    ? isArabic
      ? `${localizedCategory} بـ${bedroomTitle}`
      : `${bedroomTitle} ${localizedCategory}`
    : localizedCategory;

  const isCommunity = Boolean(isCommunityPage || communitySlug);

  let resolvedLocationName = locationName;
  if (isCommunity && communitySlug) {
    if (
      !locationName ||
      locationName.toLowerCase() === (citySlug || "").toLowerCase() ||
      locationName.toLowerCase() ===
        formatLocationTitle(citySlug || "").toLowerCase()
    ) {
      resolvedLocationName = formatLocationTitle(communitySlug);
    }
  }
  if (!resolvedLocationName) {
    resolvedLocationName = citySlug
      ? formatLocationTitle(citySlug)
      : isArabic
        ? "الإمارات"
        : "Dubai";
  }
  if (isArabic) {
    resolvedLocationName = cleanArabicLocationName(resolvedLocationName);
  }

  const isCountryContext = !citySlug && !communitySlug && !developerSlug;
  const exploreDestination = isArabic
    ? rawCommunities.length > 0
      ? "المجتمعات"
      : isCountryContext || bedroomSlug
        ? "الإمارات"
        : "المدن"
    : rawCommunities.length > 0
      ? "Communities"
      : isCountryContext || bedroomSlug
        ? "Emirates"
        : "City";
  const shouldLinkLocationsAsCities =
    rawCommunities.length === 0 &&
    navigationLocations.length > 0 &&
    !communitySlug &&
    !developerSlug &&
    (transactionType === "sale" ||
      transactionType === "resale" ||
      transactionType === "offplan");

  // Dynamic Explore Heading based on specifications
  let exploreHeading = "";
  const catWord = categoryName?.trim() || "Properties";

  if (isArabic && bedroomTitle) {
    exploreHeading = `استكشف ${bedroomCategory} للبيع حسب ${exploreDestination}`;
  } else if (isArabic && isCommunity && !transactionType) {
    exploreHeading = "استكشف مجتمعات أخرى";
  } else if (isArabic && transactionType === "offplan") {
    exploreHeading = `استكشف ${categoryName ? localizedCategory : "العقارات"} على الخارطة حسب ${exploreDestination}`;
  } else if (isArabic && transactionType === "resale") {
    exploreHeading = `استكشف ${categoryName ? localizedCategory : "العقارات"} لإعادة البيع حسب ${exploreDestination}`;
  } else if (isArabic) {
    exploreHeading = `استكشف ${categoryName ? localizedCategory : "العقارات"} للبيع حسب ${exploreDestination}`;
  } else if (bedroomTitle) {
    exploreHeading = `Explore ${bedroomCategory} ${transactionText} by ${exploreDestination}`;
  } else if (isCommunity && !transactionType) {
    exploreHeading = "Explore other communities";
  } else if (transactionType === "offplan") {
    exploreHeading = `Explore Off-Plan ${catWord}${
      isCountryContext ? " for sale" : ""
    } by ${exploreDestination}`;
  } else if (transactionType === "resale") {
    exploreHeading = `Explore ${catWord} for resale by ${exploreDestination}`;
  } else {
    exploreHeading = `Explore ${catWord} for sale by ${exploreDestination}`;
  }

  const nearbyHeading = isArabic ? "مناطق قريبة" : "Nearby Areas";
  const categoriesHeading = isArabic
    ? "أنواع العقارات الأخرى"
    : "Other property types";
  const usefulLinksHeading = isArabic ? "روابط مفيدة" : "Useful links";
  const developersHeading = isArabic
    ? "استكشف مطورين آخرين"
    : "Explore Other Developers";
  const recommendedSearchesHeading = isArabic
    ? "عمليات البحث الموصى بها"
    : "Recommended searches";

  return (
    <section
      dir={isArabic ? "rtl" : undefined}
      className="w-full bg-[#F8F9FA] py-10 md:py-14 text-[#2D2D2D]"
    >
      <PropertyCommunitiesFooterExpansionProvider>
        <div className="custom-container px-4">
          {/* Section 1: Explore Communities / Locations */}
          {hasCommunities ? (
            <div className="mb-10">
              <h2 className="text-2xl md:text-[28px] font-bold text-[#1A1A1A] mb-6 tracking-tight font-serif">
                {exploreHeading}
              </h2>
              <PropertyCommunitiesExpandableGrid
                viewAllLabel={isArabic ? "عرض الكل" : undefined}
                viewLessLabel={isArabic ? "عرض أقل" : undefined}
              >
                {communities.map((item) => {
                  const linkHref = shouldLinkLocationsAsCities
                    ? `${routePrefix}/${countrySlug}/${item.slug}${
                        transactionType ? `/${transactionType}` : ""
                      }${categorySlug ? `/${categorySlug}` : ""}${
                        bedroomSlug ? `/${bedroomSlug}` : ""
                      }`
                    : `${routePrefix}/${countrySlug}/${citySlug || "dubai"}/communities/${item.slug}${
                        transactionType ? `/${transactionType}` : ""
                      }${categorySlug ? `/${categorySlug}` : ""}${
                        bedroomSlug ? `/${bedroomSlug}` : ""
                      }`;

                  let labelText = "";
                  const itemLocationName = isArabic
                    ? cleanArabicLocationName(item.name)
                    : item.name;
                  if (isArabic && transactionType === "offplan") {
                    labelText = `${categoryName ? bedroomCategory : "عقارات"} على الخارطة في ${itemLocationName}`;
                  } else if (isArabic && transactionType === "resale") {
                    labelText = `${categoryName ? bedroomCategory : "عقارات"} لإعادة البيع في ${itemLocationName}`;
                  } else if (isArabic && isCommunity && !transactionType) {
                    labelText = itemLocationName;
                  } else if (isArabic) {
                    labelText = `${categoryName ? bedroomCategory : "عقارات"} للبيع في ${itemLocationName}`;
                  } else if (transactionType === "offplan") {
                    if (categoryName) {
                      labelText = `Off-plan ${bedroomCategory.toLowerCase()} in ${item.name}`;
                    } else {
                      labelText = `Off-plan properties in ${item.name}`;
                    }
                  } else if (transactionType === "resale") {
                    if (categoryName) {
                      labelText = `Resale ${bedroomCategory.toLowerCase()} in ${item.name}`;
                    } else {
                      labelText = `Resale properties in ${item.name}`;
                    }
                  } else if (isCommunity && !transactionType) {
                    labelText = item.name;
                  } else {
                    if (categoryName) {
                      labelText = `${bedroomCategory} for sale in ${item.name}`;
                    } else {
                      labelText = `Properties for sale in ${item.name}`;
                    }
                  }

                  return (
                    <Link
                      key={`comm-${item.id}-${item.slug}`}
                      href={linkHref}
                      className="text-[14px] md:text-[15px] text-[#4A5568] hover:text-primary transition-colors leading-snug py-1"
                    >
                      {labelText}
                      {!(isCommunity && !transactionType) &&
                      typeof item.property_count === "number" &&
                      item.property_count >= 0 ? (
                        <span className="text-[#718096] ms-1">
                          ({formatPropertyCount(item.property_count)})
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </PropertyCommunitiesExpandableGrid>
            </div>
          ) : null}

          {/* Section: Developers */}
          {hasDevelopers ? (
            <div className="mb-10">
              <h2 className="text-2xl md:text-[28px] font-bold text-[#1A1A1A] mb-6 tracking-tight font-serif">
                {developersHeading}
              </h2>
              <PropertyCommunitiesExpandableGrid
                viewAllLabel={isArabic ? "عرض الكل" : undefined}
                viewLessLabel={isArabic ? "عرض أقل" : undefined}
              >
                {developers.map((item) => {
                  const linkHref = `${routePrefix}/${countrySlug}/developers/${item.slug}`;

                  return (
                    <Link
                      key={`dev-${item.id}-${item.slug}`}
                      href={linkHref}
                      className="text-[14px] md:text-[15px] text-[#4A5568] hover:text-primary transition-colors leading-snug py-1"
                    >
                      {item.name}
                      {typeof item.property_count === "number" &&
                      item.property_count >= 0 ? (
                        <span className="text-[#718096] ms-1">
                          ({formatPropertyCount(item.property_count)})
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </PropertyCommunitiesExpandableGrid>
            </div>
          ) : null}

          {/* Section 2: Nearby Areas */}
          {hasNearby ? (
            <div className="mb-10">
              <h3 className="text-xl md:text-2xl font-bold text-[#1A1A1A] mb-4 tracking-tight font-serif">
                {nearbyHeading}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-3">
                {nearbyAreas.map((item) => {
                  const linkHref = `${routePrefix}/${countrySlug}/${item.slug}${
                    transactionType ? `/${transactionType}` : ""
                  }${categorySlug ? `/${categorySlug}` : ""}${
                    bedroomSlug ? `/${bedroomSlug}` : ""
                  }`;

                  let labelText = "";
                  const itemLocationName = isArabic
                    ? cleanArabicLocationName(item.name)
                    : item.name;
                  if (isArabic && transactionType === "offplan") {
                    labelText = `${categoryName ? bedroomCategory : "عقارات"} على الخارطة في ${itemLocationName}`;
                  } else if (isArabic && transactionType === "resale") {
                    labelText = `${categoryName ? bedroomCategory : "عقارات"} لإعادة البيع في ${itemLocationName}`;
                  } else if (isArabic) {
                    labelText = `${categoryName ? bedroomCategory : "عقارات"} للبيع في ${itemLocationName}`;
                  } else if (transactionType === "offplan") {
                    if (categoryName) {
                      labelText = `Off-plan ${bedroomCategory.toLowerCase()} in ${item.name}`;
                    } else {
                      labelText = `Off-plan properties in ${item.name}`;
                    }
                  } else if (transactionType === "resale") {
                    if (categoryName) {
                      labelText = `Resale ${bedroomCategory.toLowerCase()} in ${item.name}`;
                    } else {
                      labelText = `Resale properties in ${item.name}`;
                    }
                  } else {
                    if (categoryName) {
                      labelText = `${bedroomCategory} for sale in ${item.name}`;
                    } else {
                      labelText = `Properties for sale in ${item.name}`;
                    }
                  }

                  return (
                    <Link
                      key={`nearby-${item.id}-${item.slug}`}
                      href={linkHref}
                      className="text-[14px] md:text-[15px] text-[#4A5568] hover:text-primary transition-colors leading-snug py-1"
                    >
                      {labelText}
                      {typeof item.property_count === "number" &&
                      item.property_count >= 0 ? (
                        <span className="text-[#718096] ms-1">
                          ({formatPropertyCount(item.property_count)})
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Bottom Columns: Other property types & Useful links */}
          {hasCategories ||
          hasUsefulLinks ||
          hasRecommendedLocationSearches ||
          hasRecommendedSearches ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {hasRecommendedLocationSearches ? (
                <div className="lg:col-span-1">
                  <h3 className="text-xl md:text-2xl font-bold text-[#1A1A1A] mb-4 tracking-tight font-serif">
                    {recommendedSearchesHeading}
                  </h3>
                  <div className="flex flex-col gap-y-2">
                    {recommendedLocationSearches.map((item) => {
                      const targetTransaction =
                        transactionType === "sale"
                          ? categorySlug
                            ? "sale"
                            : "resale"
                          : transactionType === "offplan"
                            ? categorySlug
                              ? "offplan"
                              : "sale"
                            : transactionType || "sale";
                      const recommendedLocationName = cleanArabicLocationName(
                        item.name,
                      );
                      const recommendedLabel = isArabic
                        ? targetTransaction === "offplan"
                          ? `عقارات على الخارطة للبيع في ${recommendedLocationName}`
                          : targetTransaction === "resale"
                            ? `عقارات لإعادة البيع في ${recommendedLocationName}`
                            : `عقارات للبيع في ${recommendedLocationName}`
                        : item.label || item.name;

                      return (
                        <Link
                          key={`recommended-location-${item.id}-${item.slug}`}
                          href={`${routePrefix}/${countrySlug}/${item.slug}/${targetTransaction}`}
                          className="text-[14px] md:text-[15px] text-[#4A5568] hover:text-primary transition-colors leading-snug py-1"
                        >
                          {recommendedLabel}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {hasRecommendedSearches ? (
                <div className="lg:col-span-1">
                  <h3 className="text-xl md:text-2xl font-bold text-[#1A1A1A] mb-4 tracking-tight font-serif">
                    {recommendedSearchesHeading}
                  </h3>
                  <div className="flex flex-col gap-y-2">
                    {recommendedSearches.map((item) => {
                      const categoryRoute = communitySlug
                        ? `${routePrefix}/${countrySlug}/${citySlug}/communities/${communitySlug}/sale/${item.targetCategorySlug}`
                        : `${routePrefix}/${countrySlug}/${citySlug}/sale/${item.targetCategorySlug}`;
                      const recommendedBedroomLabel = item.label.trim();

                      return (
                        <Link
                          key={`recommended-bedroom-${item.targetCategorySlug}-${item.bedroom_id}-${item.bedroomSlug}`}
                          href={`${categoryRoute}/${item.bedroomSlug}`}
                          className="text-[14px] md:text-[15px] text-[#4A5568] hover:text-primary transition-colors leading-snug py-1"
                        >
                          {recommendedBedroomLabel}
                          {typeof item.property_count === "number" &&
                          item.property_count >= 0 ? (
                            <span className="text-[#718096] ms-1">
                              ({formatPropertyCount(item.property_count)})
                            </span>
                          ) : null}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Section 3: Other Property Types */}
              {hasCategories ? (
                <div className="lg:col-span-1">
                  <h3 className="text-xl md:text-2xl font-bold text-[#1A1A1A] mb-4 tracking-tight font-serif">
                    {categoriesHeading}
                  </h3>
                  <div className="grid grid-cols-1 gap-y-3">
                    {categories.map((item) => {
                      const targetCategorySlug = item.slug;
                      const pluralCatName = item.name;

                      let linkHref = "";
                      if (communitySlug && citySlug) {
                        linkHref = `${routePrefix}/${countrySlug}/${citySlug}/communities/${communitySlug}/${
                          transactionType || "sale"
                        }/${targetCategorySlug}`;
                      } else if (citySlug) {
                        linkHref = `${routePrefix}/${countrySlug}/${citySlug}/${
                          transactionType || "sale"
                        }/${targetCategorySlug}`;
                      } else {
                        linkHref = `${routePrefix}/${countrySlug}/${
                          transactionType || "sale"
                        }/${targetCategorySlug}`;
                      }

                      let labelText = "";
                      if (isArabic && transactionType === "offplan") {
                        labelText = `${pluralCatName} على الخارطة في ${resolvedLocationName}`;
                      } else if (isArabic && transactionType === "resale") {
                        labelText = `${pluralCatName} لإعادة البيع في ${resolvedLocationName}`;
                      } else if (isArabic) {
                        labelText = `${pluralCatName} للبيع في ${resolvedLocationName}`;
                      } else if (transactionType === "offplan") {
                        labelText = `Off-plan ${pluralCatName.toLowerCase()} in ${resolvedLocationName}`;
                      } else if (transactionType === "resale") {
                        labelText = `${pluralCatName} for resale in ${resolvedLocationName}`;
                      } else {
                        labelText = `${pluralCatName} for sale in ${resolvedLocationName}`;
                      }

                      return (
                        <Link
                          key={`cat-${item.id}-${item.slug}`}
                          href={linkHref}
                          className="text-[14px] md:text-[15px] text-[#4A5568] hover:text-primary transition-colors leading-snug py-1"
                        >
                          {labelText}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Section 4: Useful links */}
              {hasUsefulLinks ? (
                <div className="lg:col-span-1">
                  <h3 className="text-xl md:text-2xl font-bold text-[#1A1A1A] mb-4 tracking-tight font-serif">
                    {usefulLinksHeading}
                  </h3>
                  <div className="flex flex-col gap-y-2">
                    {usefulLinks.map((item) => {
                      const itemSlug = item.slug || "sale";

                      let linkHref = "";
                      if (communitySlug && citySlug) {
                        linkHref = `${routePrefix}/${countrySlug}/${citySlug}/communities/${communitySlug}/${itemSlug}`;
                      } else if (citySlug) {
                        linkHref = `${routePrefix}/${countrySlug}/${citySlug}/${itemSlug}`;
                      } else {
                        linkHref = `${routePrefix}/${countrySlug}/${itemSlug}`;
                      }

                      let labelText = "";
                      if (isArabic && itemSlug.includes("offplan")) {
                        labelText = `عقارات على الخارطة للبيع في ${resolvedLocationName}`;
                      } else if (isArabic && itemSlug.includes("resale")) {
                        labelText = `عقارات لإعادة البيع في ${resolvedLocationName}`;
                      } else if (isArabic) {
                        labelText = `عقارات للبيع في ${resolvedLocationName}`;
                      } else if (itemSlug.includes("offplan")) {
                        labelText = `Off-plan properties for sale in ${resolvedLocationName}`;
                      } else if (itemSlug.includes("resale")) {
                        labelText = `Resale properties for sale in ${resolvedLocationName}`;
                      } else {
                        labelText = `Properties for sale in ${resolvedLocationName}`;
                      }

                      return (
                        <Link
                          key={`useful-${item.id}-${itemSlug}`}
                          href={linkHref}
                          className="text-[14px] md:text-[15px] text-[#4A5568] hover:text-primary transition-colors leading-snug py-1"
                        >
                          {labelText}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </PropertyCommunitiesFooterExpansionProvider>
    </section>
  );
}
