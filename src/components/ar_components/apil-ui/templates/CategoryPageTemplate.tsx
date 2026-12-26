import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountrySeoBlock,
} from "@/data/ar/countries";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import type { IProperty } from "@/types/property";
import type { ChartSectionApiData } from "@/components/charts/types";
import type { ReactNode } from "react";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import { ChartsSection } from "@/components/charts";
import { getProjectViewMoreUrl } from "@/utils/relatedListings";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import PageHeroSection from "../shared/PageHeroSection";
import PropertySearchFilterBar from "../shared/PropertySearchFilterBar";
import ProjectsSection from "../shared/ProjectsSection";
import PropertiesSection from "../shared/PropertiesSection";
import PropertyCommunitiesFooterSection from "@/components/ar_components/apil-ui/shared/PropertyCommunitiesFooterSection";
import { fetchArabicPropertyCommunitiesData } from "@/utils/propertyCommunitiesFetch";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  buildPropertyPaginationSchemaId,
  formatItemListItems,
  formatProjectsForItemList,
  getPropertyPaginationSchemaState,
  pluralizePropertyTypeSchemaName,
} from "@/utils/structured-data";
import { prefixArabicPath } from "@/utils/arabicRoutes";

export interface CategoryTemplatePageData extends ChartSectionApiData {
  countrySlug: string;
  citySlug?: string;
  communitySlug?: string;
  categorySlug: string;
  category: { singularName: string };
  transactionType?: "sale" | "offplan" | "resale";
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
  propertiesHeading: string;
  projectsHeading: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  canonicalUrl?: string | null;
  contentBlocks?: CommonListingContentBlock[];
  apiContentBacked?: boolean;
  recommended_searches?: boolean;
  faqs: CountryFAQItem[];
}

interface CategoryPageTemplateProps {
  page: CategoryTemplatePageData;
  baseUrl?: string;
  properties?: IProperty[];
  projects?: any[];
  propertyPagination?: {
    currentPage: number;
    lastPage: number;
    basePath: string;
  };
  afterBreadcrumbs?: ReactNode;
  showProjects?: boolean;
  bedroomSlug?: string;
  paginationSeo?: PropertyPaginationSeoState;
}

function withTrailingSlash(url: string) {
  if (!url) return url;
  const [withoutHash, hash = ""] = url.split("#");
  const [withoutQuery, query = ""] = withoutHash.split("?");
  const cleanPath =
    withoutQuery !== "/" && withoutQuery !== "/ar" && withoutQuery.endsWith("/")
      ? withoutQuery.replace(/\/+$/, "")
      : withoutQuery;
  return `${cleanPath}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
}

function getPropertySchemaType(property: IProperty, categorySlug?: string) {
  const value =
    `${categorySlug || ""} ${property.category || ""} ${property.property_type || ""}`.toLowerCase();

  if (/apartment|penthouse|شقة|شقق|بنتهاوس/i.test(value)) return "Apartment";
  if (/office|land|مكتب|مكاتب|أرض|ارض|أراضي|اراضي/i.test(value)) return "Place";
  if (
    value.includes("villa") ||
    value.includes("townhouse") ||
    value.includes("mansion")
  ) {
    return "House";
  }

  return "House";
}

function getPropertySchemaIdSuffix(schemaType: string) {
  return schemaType.toLowerCase();
}

function mapPropertiesForSchema(
  properties: IProperty[],
  countrySlug?: string,
  categorySlug?: string,
  cityName?: string,
  countryName?: string,
) {
  return properties.map((property) => ({
    name: property.name,
    url: prefixArabicPath(
      property.slug
        ? `/property-detail/${property.slug}`
        : property.permalink || "",
    ),
    image: property.images?.[0]?.url,
    price: property.price,
    schemaType: getPropertySchemaType(property, categorySlug),
    numberOfBedrooms: property.bedroom,
    numberOfBathroomsTotal: property.no_of_bathroom,
    address: {
      streetAddress: property.address,
      addressLocality: property.community_area,
      addressRegion: property.city || cityName,
      addressCountry: property.country || countryName,
    },
  }));
}

function mapProjectsForSchema(
  projects: any[],
  cityName?: string,
  countryName?: string,
) {
  return formatProjectsForItemList(
    projects.map((project) => ({
      name: project.project_name || project.title,
      url: project.slug ? `/ar/projects/${project.slug}` : project.href,
      address: project.address,
      community: project.community_area,
      city: project.city || cityName,
      country: project.country || countryName,
    })),
  ).map((item) => {
    const projectUrl = withTrailingSlash(item.url);

    return {
      name: item.name,
      url: projectUrl,
      address: item.address,
    };
  });
}

export default async function CategoryPageTemplate({
  page,
  baseUrl,
  properties = [],
  projects = [],
  propertyPagination,
  afterBreadcrumbs,
  showProjects: showProjectsProp = true,
  bedroomSlug,
  paginationSeo,
}: CategoryPageTemplateProps) {
  const isCountryPage = !page.citySlug && !page.communitySlug;
  const showFooterCommunities =
    isCountryPage ||
    Boolean(bedroomSlug) ||
    Boolean(page.recommended_searches && page.citySlug);
  const propertyCommunitiesData = showFooterCommunities
    ? await fetchArabicPropertyCommunitiesData({
        countrySlug: page.countrySlug,
        citySlug: page.citySlug,
        communitySlug: page.communitySlug,
        transactionType: page.transactionType || "sale",
        categorySlug: page.categorySlug,
        bedroomSlug,
        locationName: page.citySlug || page.countrySlug,
        categoryName: page.category.singularName,
      })
    : null;

  const defaultCity = page.citySlug
    ? page.breadcrumbs.find((item) => item.href.endsWith(`/${page.citySlug}`))
        ?.label
    : undefined;
  const defaultCommunity = page.communitySlug
    ? page.breadcrumbs.find((item) =>
        item.href.endsWith(`/communities/${page.communitySlug}`),
      )?.label
    : undefined;
  const schemaCountryName = page.breadcrumbs.find((item) =>
    item.href.endsWith(`/${page.countrySlug}`),
  )?.label;
  const defaultStatus = page.transactionType === "offplan" ? "offplan" : "any";
  const locationLabel =
    defaultCommunity ||
    defaultCity ||
    page.breadcrumbs.find((item) => item.href.endsWith(`/${page.countrySlug}`))
      ?.label ||
    page.countrySlug.toUpperCase();
  const listingContext = {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    communitySlug: page.communitySlug,
    categorySlug: page.categorySlug,
    transactionType: page.transactionType || "sale",
    locale: "ar" as const,
  };
  const showProjects = showProjectsProp && page.transactionType !== "resale";
  const projectsHref = showProjects
    ? prefixArabicPath(getProjectViewMoreUrl(listingContext))
    : "";
  const renderCategorySchemas = !page.communitySlug;
  const renderCommunityOffPlanCategorySchemas =
    Boolean(page.communitySlug) && page.transactionType === "offplan";
  const renderCommunitySaleCategorySchemas =
    Boolean(page.communitySlug) && page.transactionType === "sale";
  const renderCommunityResaleCategorySchemas =
    Boolean(page.communitySlug) && page.transactionType === "resale";
  const schemaName = pluralizePropertyTypeSchemaName(
    page.hero.title || page.seo.title,
    "ar",
  );
  const propertyListSchemaName = pluralizePropertyTypeSchemaName(
    page.hero.title || page.propertiesHeading,
    "ar",
  );
  const propertiesHeadingSchemaName = pluralizePropertyTypeSchemaName(
    page.propertiesHeading,
    "ar",
  );
  const projectsHeadingSchemaName = pluralizePropertyTypeSchemaName(
    page.projectsHeading,
    "ar",
  );
  const schemaDescription = page.hero.description || page.seo.description;
  const paginationSchema = getPropertyPaginationSchemaState({
    route: page.canonicalUrl || page.route,
    paginationSeo,
    locale: "ar",
    name: schemaName,
    description: schemaDescription,
  });
  const pageUrl = withTrailingSlash(paginationSchema.pageUrl);
  const siteUrl = withTrailingSlash(buildCanonicalUrl("/ar"));
  const websiteId = `${siteUrl}#website`;
  const propertyListItems = formatItemListItems(
    mapPropertiesForSchema(
      properties,
      page.countrySlug,
      page.categorySlug,
      defaultCity,
      schemaCountryName,
    ),
  ).map((item) => {
    const itemUrl = withTrailingSlash(item.url);
    const schemaType = item.schemaType || "House";

    return {
      ...item,
      url: itemUrl,
      itemId: `${itemUrl}#${getPropertySchemaIdSuffix(
        Array.isArray(schemaType) ? schemaType[0] : schemaType,
      )}`,
    };
  });
  const projectItems = showProjects
    ? mapProjectsForSchema(projects, defaultCity, schemaCountryName)
    : [];

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      {renderCategorySchemas ? (
        <>
          <CollectionPageSchema
            id={`${page.templateKey}-collectionpage-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "collectionpage",
            )}
            name={paginationSchema.name || schemaName}
            description={paginationSchema.description || schemaDescription}
            url={pageUrl}
            websiteId={websiteId}
            inLanguage="ar-AE"
            mainEntity={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "propertylist"),
            }}
            breadcrumb={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "breadcrumb"),
            }}
          />
          <ItemListSchema
            id={`${page.templateKey}-property-list-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
            name={propertyListSchemaName}
            items={propertyListItems}
            itemType="property"
            inferBedroomsFromUrl
          />
          {showProjects && projectItems.length ? (
            <ItemListSchema
              id={`${page.templateKey}-related-projects-schema`}
              schemaId={buildPropertyPaginationSchemaId(
                pageUrl,
                "relatedprojects",
              )}
              name={projectsHeadingSchemaName}
              items={projectItems}
              itemType="project"
              itemSchemaType="Residence"
            />
          ) : null}
        </>
      ) : null}
      {renderCommunityOffPlanCategorySchemas ||
      renderCommunitySaleCategorySchemas ||
      renderCommunityResaleCategorySchemas ? (
        <>
          <CollectionPageSchema
            id={`${page.templateKey}-collectionpage-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "collectionpage",
            )}
            name={paginationSchema.name || schemaName}
            description={paginationSchema.description || schemaDescription}
            url={pageUrl}
            websiteId={websiteId}
            inLanguage="ar-AE"
            mainEntity={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "propertylist"),
            }}
            breadcrumb={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "breadcrumb"),
            }}
          />
          <ItemListSchema
            id={`${page.templateKey}-property-list-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
            name={`${propertiesHeadingSchemaName} الأكثر طلباً`}
            items={propertyListItems}
            itemType="property"
            inferBedroomsFromUrl
          />
          {showProjects && projectItems.length ? (
            <ItemListSchema
              id={`${page.templateKey}-related-projects-schema`}
              schemaId={buildPropertyPaginationSchemaId(
                pageUrl,
                "relatedprojects",
              )}
              name={projectsHeadingSchemaName}
              items={projectItems}
              itemType="project"
              itemSchemaType="Residence"
            />
          ) : null}
        </>
      ) : null}

      <PageHeroSection
        title={page.hero.title}
        description={page.hero.description}
        image={page.hero.image}
        imageAlt={page.hero.imageAlt}
      />

      <PropertySearchFilterBar
        transactionType={page.transactionType || "sale"}
        countrySlug={page.countrySlug}
        citySlug={page.citySlug}
        defaultCity={defaultCity}
        defaultCommunity={defaultCommunity}
        defaultCommunitySlug={page.communitySlug}
        defaultCategory={page.categorySlug}
        defaultStatus={defaultStatus}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.templateKey}-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      {afterBreadcrumbs}

      <PropertiesSection
        title={page.hero.title}
        properties={properties}
        pagination={propertyPagination}
      />

      {showProjects ? (
        <ProjectsSection
          title={page.projectsHeading}
          actionLabel={`عرض كل المشاريع في ${locationLabel}`}
          actionHref={projectsHref}
          projects={projects}
        />
      ) : null}

      {!page.contentBlocks?.some((b) =>
        Boolean((b as any).chartMaster || (b as any).chart_master),
      ) ? (
        <div className="custom-container px-4">
          <ChartsSection
            locale="ar-AE-u-nu-arab"
            id={`category-chart-section-${page.templateKey}`}
            eyebrow="بيانات سوق العقارات"
            chartMasterData={page.chart_master_data}
            charts={page.chart_masters}
          />
        </div>
      ) : null}

      {!paginationSeo?.isSecondaryPage ? (
        <>
          {page.contentBlocks?.length ? (
            <CountrySeoContentSection contentBlocks={page.contentBlocks} />
          ) : page.seoContentHtml ? (
            <CountrySeoContentSection
              blocks={page.seoBlocks}
              htmlContent={page.seoContentHtml}
            />
          ) : (
            <CountrySeoContentSection blocks={page.seoBlocks} />
          )}

          {page.faqs.length ? (
            <FAQSection
              faqs={page.faqs}
              schemaId={`${page.templateKey}-faq-schema`}
              schemaUrl={pageUrl}
            />
          ) : null}
        </>
      ) : null}

      <PropertyCommunitiesFooterSection
        data={propertyCommunitiesData}
        context={{
          countrySlug: page.countrySlug,
          citySlug: page.citySlug,
          communitySlug: page.communitySlug,
          transactionType: page.transactionType || "sale",
          categorySlug: page.categorySlug,
          bedroomSlug,
          locationName: locationLabel,
          categoryName: page.category.singularName,
          isCommunityPage: Boolean(page.communitySlug),
        }}
        enabled={showFooterCommunities}
        locale="ar"
      />
    </main>
  );
}
