import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BasicConsultationForm from "@/ar_components/inquiry/BasicConsultationForm";
import {
  CollectionPageSchema,
  ItemListSchema,
} from "@/components/ar_components/apil-ui/structured-data";
import ProjectSearch from "./ProjectSearch";
import CommonListingContentSections from "@/components/apil-ui/shared/CommonListingContentSections";
import { CachedFetchAr } from "@/utils/fetchAr";
import type { IPaginationMeta } from "@/types/common";
import {
  buildProjectListingEndpoint,
  getProjectHiddenFilters,
  resolveCountryIdFromSlug,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import { fetchCountryScopedLocationOptions } from "@/utils/countryScopedFilterOptions";
import {
  appendListingPaginationReference,
  getListingIndexabilityState,
  isListingPaginationPageOutOfRange,
} from "@/utils/listingPaginationSeo";
import {
  buildCanonicalUrl,
  fetchCommonListingContent,
} from "@/utils/commonListingContent";
import {
  getArabicProjectPaginationMetadata,
  getArabicProjectPaginationSeoState,
  ARABIC_PROJECTS_PAGE_HEADING,
} from "@/utils/projectPaginationSeo";


export const revalidate = 0;

const PROJECTS_SCHEMA_NAME = "مشاريع على الخارطة في الإمارات العربية المتحدة";
const PROJECTS_ITEM_LIST_SCHEMA_NAME =
  "مشاريع مختارة على الخارطة في الإمارات العربية المتحدة";
const PROJECTS_SCHEMA_DESCRIPTION =
  "استكشف المشاريع العقارية الجديدة في الإمارات العربية المتحدة، بما في ذلك الشقق والفلل والمجمعات السكنية في دبي وأبوظبي وبقية الإمارات.";

interface ProjectsResponse {
  data: any[];
  meta: IPaginationMeta;
}

function getSearchParamValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] || "" : value || "";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<ListingSearchParams>;
}): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getArabicProjectPaginationSeoState(
    resolvedSearchParams,
  );
  const indexability = getListingIndexabilityState(resolvedSearchParams);
  const [baseMetadata, commonListingContent] = await Promise.all([
    Promise.resolve(
      getArabicProjectPaginationMetadata(
        paginationSeo,
        indexability.isIndexable,
      ),
    ),
    fetchCommonListingContent({ hub: "projects", locale: "ar" }),
  ]);
  const metadataPage = indexability.isIndexable ? paginationSeo.page : 1;
  const apiTitle = commonListingContent.seo.title
    ? appendListingPaginationReference(
        commonListingContent.seo.title,
        metadataPage,
        "ar",
      )
    : undefined;
  const apiDescription = commonListingContent.seo.description
    ? appendListingPaginationReference(
        commonListingContent.seo.description,
        metadataPage,
        "ar",
      )
    : undefined;

  return {
    ...baseMetadata,
    ...(apiTitle ? { title: apiTitle } : {}),
    ...(apiDescription ? { description: apiDescription } : {}),
    ...(commonListingContent.seo.keywords
      ? { keywords: commonListingContent.seo.keywords }
      : {}),
    openGraph: {
      ...baseMetadata.openGraph,
      ...(apiTitle ? { title: apiTitle } : {}),
      ...(apiDescription ? { description: apiDescription } : {}),
    },
  };
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<ListingSearchParams>;
}) {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getArabicProjectPaginationSeoState(
    resolvedSearchParams,
  );
  const normalizedSearchParams: ListingSearchParams = {
    ...resolvedSearchParams,
    page: String(paginationSeo.page),
  };
  const currentPage = String(paginationSeo.page);
  const filterProjectName = getSearchParamValue(
    resolvedSearchParams["filter[project_name]"],
  );
  const filterDeveloperName = getSearchParamValue(
    resolvedSearchParams["filter[developer_name]"],
  );
  const filterCommunityName = getSearchParamValue(
    resolvedSearchParams["filter[community_area_name]"],
  );
  const filterCityName =
    getSearchParamValue(resolvedSearchParams["filter[city_name]"]) ||
    getSearchParamValue(resolvedSearchParams["filter[city_slug]"]);
  const filterCategoryName =
    getSearchParamValue(resolvedSearchParams["filter[category_name]"]) ||
    getSearchParamValue(resolvedSearchParams["filter[category_slug]"]);
  const filterHandover = getSearchParamValue(
    resolvedSearchParams["filter[top_card_handover]"],
  );
  const filterStartingPrice = getSearchParamValue(
    resolvedSearchParams["filter[starting_price]"],
  );
  const filterCountrySlug =
    getSearchParamValue(resolvedSearchParams["filter[country_slug]"]) ||
    "uae";
  const requestedCountryId = getSearchParamValue(
    resolvedSearchParams["filter[country_id]"],
  );
  const [hiddenProjectFilters, projectsEndpoint] = await Promise.all([
    getProjectHiddenFilters(normalizedSearchParams),
    buildProjectListingEndpoint(normalizedSearchParams),
  ]);
  const filterCountryId =
    requestedCountryId ||
    String((await resolveCountryIdFromSlug(filterCountrySlug, "ar")) || "");
  const commonListingContent = await fetchCommonListingContent({
    hub: "projects",
    locale: "ar",
  });

  let projects: any[] = [];
  let meta: IPaginationMeta | null = null;
  let developers: { id: number; name: string }[] = [];
  let communities: { id: number; name: string }[] = [];
  let cities: { id: number; name: string; slug: string }[] = [];
  let categories: { id: number; name: string; slug: string }[] = [];

  try {
    const [projectsRes, developersRes, locationOptions, categoriesRes] = await Promise.all([
      CachedFetchAr<ProjectsResponse>(
        projectsEndpoint,
      ),
      filterCountryId
        ? CachedFetchAr<{ data: { id: number; name: string }[] }>(
            `developers?per_page=999&filter[country_id]=${encodeURIComponent(filterCountryId)}`,
          ).catch(() => ({ data: [] }))
        : Promise.resolve({ data: [] }),
      fetchCountryScopedLocationOptions({
        apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "",
        countrySlug: filterCountrySlug,
        locale: "ar",
      }).catch(() => ({ cities: [], communities: [] })),
      CachedFetchAr<{ data: { id: number; name: string; slug: string }[] }>(
        `categories?per_page=999&locale=ar`,
      ).catch(() => ({ data: [] })),
    ]);
    const safeName = (val: any): string => {
      if (!val) return "";
      if (typeof val === "string") return val;
      if (typeof val === "object") return val.ar || val.en || "";
      return String(val);
    };

    projects = projectsRes.data || [];
    meta = projectsRes.meta || null;
    developers = (developersRes.data || [])
      .map((d: any) => ({ id: d.id, name: safeName(d.name) }))
      .filter((d: any) => Boolean(d.name));
    communities = (locationOptions.communities || [])
      .map((c: any) => ({ id: c.id, name: safeName(c.name) }))
      .filter((c: any) => Boolean(c.name));
    cities = (locationOptions.cities || [])
      .map((c: any) => ({ id: c.id, name: safeName(c.name), slug: typeof c.slug === "string" ? c.slug : safeName(c.slug) }))
      .filter((c: any) => Boolean(c.name));
    categories = (categoriesRes.data || [])
      .map((c: any) => ({ id: c.id, name: safeName(c.name), slug: typeof c.slug === "string" ? c.slug : safeName(c.slug) }))
      .filter((c: any) => Boolean(c.name));
  } catch (error) {
    console.error("Error fetching projects page data:", error);
  }

  if (
    meta &&
    isListingPaginationPageOutOfRange(
      paginationSeo.page,
      meta.last_page,
    )
  ) {
    notFound();
  }

  const pageUrl = buildCanonicalUrl(paginationSeo.canonicalRoute);
  const websiteUrl = buildCanonicalUrl("/ar");
  const schemaName = appendListingPaginationReference(
    PROJECTS_SCHEMA_NAME,
    paginationSeo.page,
    "ar",
  );
  const itemListSchemaName = appendListingPaginationReference(
    PROJECTS_ITEM_LIST_SCHEMA_NAME,
    paginationSeo.page,
    "ar",
  );
  const schemaDescription =
    paginationSeo.isSecondaryPage && paginationSeo.heroDescription
      ? paginationSeo.heroDescription
      : PROJECTS_SCHEMA_DESCRIPTION;
  const useCommonListingContent =
    !paginationSeo.isSecondaryPage && commonListingContent.apiContentBacked;
  const heroTitle = useCommonListingContent
    ? commonListingContent.heroTitle || ARABIC_PROJECTS_PAGE_HEADING
    : ARABIC_PROJECTS_PAGE_HEADING;
  const heroDescription = useCommonListingContent
    ? commonListingContent.heroDescription || schemaDescription
    : schemaDescription;

  const itemListId = `${pageUrl}#projectlist`;

  // Helper to safely extract string from object fields
  const str = (val: any, fallback = "غير متوفر"): string => {
    if (!val) return fallback;
    if (typeof val === "string") return val;
    if (typeof val === "object") return val.ar || val.en || fallback;
    return String(val);
  };

  return (
    <div dir="rtl">
      <CollectionPageSchema
        name={schemaName}
        url={pageUrl}
        description={schemaDescription}
        websiteId={`${websiteUrl}#website`}
        inLanguage="ar-AE"
        mainEntity={{ "@id": itemListId }}
        breadcrumb={{ "@id": `${pageUrl}#breadcrumb` }}
        publisher={{
          "@id": `${buildCanonicalUrl("/")}#organization`,
        }}
      />
      <ItemListSchema
        id="ar-projects-item-list-schema"
        schemaId={itemListId}
        name={itemListSchemaName}
        itemType="project"
        itemSchemaType="Residence"
        items={projects.map((p: any) => ({
          url: buildCanonicalUrl(`/ar/projects/${p.slug}`),
          name: str(p.project_name),
        }))}
      />
      
      <ProjectSearch
        initialProjects={projects}
        initialMeta={meta}
        developers={developers}
        communities={communities}
        cities={cities}
        categories={categories}
        initialPage={currentPage}
        initialSearch={filterProjectName}
        initialDeveloper={filterDeveloperName}
        initialCommunity={filterCommunityName}
        initialCity={filterCityName}
        initialCategory={filterCategoryName}
        initialHandover={filterHandover}
        initialStartingPrice={filterStartingPrice}
        initialHiddenFilters={hiddenProjectFilters}
        heroTitle={heroTitle}
        heroDescription={heroDescription}
        heroImage={
          useCommonListingContent ? commonListingContent.heroImage : undefined
        }
        heroImageAlt={
          useCommonListingContent
            ? commonListingContent.heroImageAlt || heroTitle
            : undefined
        }
        schemaPageUrl={pageUrl}
      />
      
      <section className="px-4 custom-container pb-20">
        <BasicConsultationForm
          source="projects"
          imageUrl="/assets/images/form-bg.png"
        />
      </section>

      {useCommonListingContent ? (
        <CommonListingContentSections
          content={commonListingContent}
          locale="ar"
          schemaId="ar-projects-common-listing"
          schemaUrl={pageUrl}
        />
      ) : null}
    </div>
  );
}
