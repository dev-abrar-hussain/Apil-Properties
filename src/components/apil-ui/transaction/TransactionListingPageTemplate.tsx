import type { TransactionListingPageData } from "@/data/transactionPages";
import type { IProperty } from "@/types/property";
import type { CountryImageCard as CountryImageCardData } from "@/data/countries";
import CountryCardGrid from "../country/CountryCardGrid";
import CountryPropertyTypeSection from "../country/CountryPropertyTypeSection";
import PropertySearchFilterBar from "../shared/PropertySearchFilterBar";
import InvestmentFinderCTA from "../shared/InvestmentFinderCTA";
import ProjectsSection from "../shared/ProjectsSection";
import PropertiesSection from "../shared/PropertiesSection";
import TransactionPageTemplate from "../templates/TransactionPageTemplate";
import { getProjectViewMoreUrl } from "@/utils/relatedListings";
import { fetchCommonListingPropertyTypes } from "@/utils/commonListingContent";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";
import {
  buildPropertyPaginationSchemaId,
  buildCanonicalUrl,
  formatItemListItems,
  formatProjectsForItemList,
  getPropertyPaginationSchemaState,
} from "@/utils/structured-data";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface TransactionListingPageTemplateProps {
  page: TransactionListingPageData;
  baseUrl?: string;
  projects?: any[];
  properties?: IProperty[];
  developers?: any[];
  offplanCommunities?: CountryImageCardData[];
  totalListings?: number;
  communitiesHubAvailable?: boolean;
  propertyPagination?: {
    currentPage: number;
    lastPage: number;
    basePath: string;
  };
  paginationSeo?: PropertyPaginationSeoState;
}

const OFFPLAN_FEATURED_PROPERTIES_TITLE = "Featured Off-Plan Properties";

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

function mapProjectsForSchema(
  projects: any[],
  cityName?: string,
  countryName?: string,
) {
  return formatProjectsForItemList(
    projects.map((project) => ({
      name: project.project_name || project.title,
      url: project.slug ? `/projects/${project.slug}` : project.href,
      address: project.address,
      community: project.community_area,
      city: project.city || cityName,
      country: project.country || countryName,
    })),
  ).map((item) => ({
    name: item.name,
    url: withTrailingSlash(item.url),
    address: item.address,
  }));
}

function getPropertySchemaType(property: IProperty) {
  const value =
    `${property.category || ""} ${property.property_type || ""}`.toLowerCase();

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
  cityName?: string,
  countryName?: string,
) {
  return properties.map((property) => ({
    name: property.name,
    url: property.slug
      ? `/property-detail/${property.slug}`
      : property.permalink,
    image: property.images?.[0]?.url,
    price: property.price,
    schemaType: getPropertySchemaType(property),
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

function getFeaturedListingTitle({
  prefix,
  listingHeading,
  suffix,
}: {
  prefix: string;
  listingHeading: string;
  suffix?: string;
}) {
  const cleanPrefix = prefix.trim();
  const cleanSuffix = suffix?.trim();
  let cleanHeading = listingHeading.trim();

  if (
    cleanSuffix?.toLowerCase() === "properties" &&
    cleanHeading.toLowerCase().endsWith("projects")
  ) {
    cleanHeading = cleanHeading.replace(/\s+projects$/i, "").trim();
  }

  let title = cleanHeading;

  if (
    cleanPrefix &&
    !cleanHeading.toLowerCase().startsWith(cleanPrefix.toLowerCase())
  ) {
    title = `${cleanPrefix} ${title}`;
  }

  if (cleanSuffix && !title.toLowerCase().endsWith(cleanSuffix.toLowerCase())) {
    title = `${title} ${cleanSuffix}`;
  }

  return title;
}

export default async function TransactionListingPageTemplate({
  page,
  baseUrl,
  projects = [],
  properties = [],
  offplanCommunities = [],
  communitiesHubAvailable = true,
  propertyPagination,
  paginationSeo,
}: TransactionListingPageTemplateProps) {
  const listingContext = {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    communitySlug: page.communitySlug,
    transactionType: page.transactionType,
  };
  const schemaName = page.hero.title || page.seo.title;
  const schemaDescription = page.hero.description || page.seo.description;
  const paginationSchema = getPropertyPaginationSchemaState({
    route: page.canonicalUrl || page.route,
    paginationSeo,
    name: schemaName,
    description: schemaDescription,
  });
  const pageUrl = withTrailingSlash(paginationSchema.pageUrl);
  const siteUrl = buildCanonicalUrl("/", baseUrl);
  const websiteId = `${siteUrl}#website`;
  const cityAboutId = `${withTrailingSlash(
    buildCanonicalUrl(`/${page.countrySlug}/${page.citySlug}`, baseUrl),
  )}#city`;
  const propertyTypes = await fetchCommonListingPropertyTypes({
    context: {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: page.communitySlug,
      transactionType: page.transactionType,
    },
    parentRoute: page.route,
  });
  const renderCityOffPlanSchemas =
    page.scope === "city" && page.transactionType === "offplan";
  const renderCityResaleSchemas =
    page.scope === "city" && page.transactionType === "resale";
  const renderCommunityOffPlanSchemas =
    page.scope === "community" && page.transactionType === "offplan";
  const renderCommunityResaleSchemas =
    page.scope === "community" && page.transactionType === "resale";
  const propertyTypeItems = formatItemListItems(
    propertyTypes.map((item) => ({
      name: item.title,
      url: item.href,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const schemaCityName = page.scope === "city" ? page.cityName : undefined;
  const projectItems = mapProjectsForSchema(
    projects,
    schemaCityName,
    page.countryShortName,
  );
  const projectItemsWithIds = projectItems.map((item) => ({
    ...item,
    itemId: `${withTrailingSlash(item.url || "")}#residence`,
  }));
  const propertyListItems = formatItemListItems(
    mapPropertiesForSchema(properties, schemaCityName, page.countryShortName),
  ).map((item) => {
    const itemUrl = withTrailingSlash(item.url || "");
    const schemaType = item.schemaType || "House";

    return {
      ...item,
      url: itemUrl,
      itemId: `${itemUrl}#${getPropertySchemaIdSuffix(
        Array.isArray(schemaType) ? schemaType[0] : schemaType,
      )}`,
    };
  });
  const communitiesSchemaUrl = buildCanonicalUrl(
    `/${page.countrySlug}/${page.citySlug}/communities`,
    baseUrl,
  );
  const offplanCommunityItems = offplanCommunities.map((community) => {
    const communityUrl = buildCanonicalUrl(
      community.href.replace(/\/offplan\/?$/, ""),
      baseUrl,
    );

    return {
      name: community.title,
      url: communityUrl,
      itemId: `${communityUrl}#place`,
    };
  });
  const showRelatedCommunities =
    !(page.scope === "city" && page.transactionType === "resale") &&
    Boolean(page.relatedHeading && page.relatedCards?.length);
  const ctaLocationName = page.cityName;
  const featuredProjectsTitle = `${getFeaturedListingTitle({
    prefix: "Featured",
    listingHeading: page.listingHeading,
    suffix: "Projects",
  })} in ${page.locationName || page.cityName}`;
  return (
    <>
      {renderCityOffPlanSchemas ? (
        <>
          <CollectionPageSchema
            id={`${page.countrySlug}-${page.citySlug}-offplan-collectionpage-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "collectionpage",
            )}
            name={paginationSchema.name || schemaName}
            description={paginationSchema.description || schemaDescription}
            url={pageUrl}
            websiteId={websiteId}
            inLanguage="en-AE"
            mainEntity={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "propertylist"),
            }}
            breadcrumb={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "breadcrumb"),
            }}
            publisher={{ "@id": `${siteUrl}#organization` }}
            about={{ "@id": cityAboutId }}
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-offplan-property-types-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
            name="Property Types"
            items={propertyTypeItems}
            itemType="propertyType"
            itemShape="flat"
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-offplan-projects-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "projects")}
            name={featuredProjectsTitle}
            items={projectItemsWithIds}
            itemType="project"
            itemSchemaType="Residence"
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-offplan-property-list-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
            name={OFFPLAN_FEATURED_PROPERTIES_TITLE}
            items={propertyListItems}
            itemType="property"
          />
          {communitiesHubAvailable && offplanCommunityItems.length ? (
            <ItemListSchema
              id={`${page.countrySlug}-${page.citySlug}-offplan-communities-schema`}
              schemaId={`${communitiesSchemaUrl}#communities`}
              name={`${page.cityName} Communities`}
              items={offplanCommunityItems}
              itemType="community"
              itemSchemaType="Place"
            />
          ) : null}
        </>
      ) : null}
      {renderCityResaleSchemas ? (
        <>
          <CollectionPageSchema
            id={`${page.countrySlug}-${page.citySlug}-resale-collectionpage-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "collectionpage",
            )}
            name={paginationSchema.name || schemaName}
            description={paginationSchema.description || schemaDescription}
            url={pageUrl}
            websiteId={websiteId}
            inLanguage="en-AE"
            mainEntity={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "propertylist"),
            }}
            breadcrumb={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "breadcrumb"),
            }}
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-resale-property-types-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
            name="Property Types"
            items={propertyTypeItems}
            itemType="propertyType"
            itemShape="flat"
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-resale-property-list-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
            name={page.hero.title || page.listingHeading}
            items={propertyListItems}
            itemType="property"
          />
        </>
      ) : null}
      {renderCommunityOffPlanSchemas ? (
        <>
          <CollectionPageSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-offplan-collectionpage-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "collectionpage",
            )}
            name={paginationSchema.name || schemaName}
            description={paginationSchema.description || schemaDescription}
            url={pageUrl}
            websiteId={websiteId}
            inLanguage="en-AE"
            mainEntity={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "propertylist"),
            }}
            breadcrumb={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "breadcrumb"),
            }}
            publisher={{ "@id": `${siteUrl}#organization` }}
            about={{
              "@type": "Thing",
              "@id": `${pageUrl}#offplan`,
              name: `Off-Plan Properties in ${page.locationName || page.cityName}`,
            }}
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-offplan-projects-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "projects")}
            name={featuredProjectsTitle}
            items={projectItemsWithIds}
            itemType="project"
            itemSchemaType="Residence"
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-offplan-property-types-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
            name="Property Types"
            items={propertyTypeItems}
            itemType="propertyType"
            itemShape="flat"
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-offplan-property-list-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
            name={OFFPLAN_FEATURED_PROPERTIES_TITLE}
            items={propertyListItems}
            itemType="property"
          />
        </>
      ) : null}
      {renderCommunityResaleSchemas ? (
        <>
          <CollectionPageSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-resale-collectionpage-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "collectionpage",
            )}
            name={paginationSchema.name || schemaName}
            description={paginationSchema.description || schemaDescription}
            url={pageUrl}
            websiteId={websiteId}
            inLanguage="en-AE"
            mainEntity={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "propertylist"),
            }}
            breadcrumb={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "breadcrumb"),
            }}
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-resale-property-types-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
            name="Property Types"
            items={propertyTypeItems}
            itemType="propertyType"
            itemShape="flat"
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-resale-property-list-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
            name={page.hero.title || page.listingHeading}
            items={propertyListItems}
            itemType="property"
          />
        </>
      ) : null}

      <TransactionPageTemplate
        hero={page.hero}
        breadcrumbs={page.breadcrumbs}
        breadcrumbSchemaId={`${page.countrySlug}-${page.citySlug}-${page.transactionType}-breadcrumb-schema`}
        faqs={page.faqs}
        faqSchemaId={`${page.countrySlug}-${page.citySlug}-${page.transactionType}-faq-schema`}
        seoBlocks={page.seoBlocks}
        seoContentHtml={page.seoContentHtml}
        contentBlocks={page.contentBlocks}
        apiContentBacked={page.apiContentBacked}
        chart_master_data={page.chart_master_data}
        chart_masters={page.chart_masters}
        chartSectionId={`transaction-chart-section-${page.countrySlug}-${page.citySlug}-${page.transactionType}`}
        recommended_searches={page.recommended_searches}
        countrySlug={page.countrySlug}
        citySlug={page.citySlug}
        communitySlug={page.communitySlug}
        transactionType={page.transactionType}
        locationName={page.locationName || page.cityName}
        filterBar={
          <PropertySearchFilterBar
            transactionType={page.transactionType}
            countrySlug={page.countrySlug}
            citySlug={page.citySlug}
            defaultCity={page.scope === "city" ? page.cityName : undefined}
            defaultCommunity={
              page.scope === "community" ? page.cityName : undefined
            }
            defaultCommunitySlug={page.communitySlug}
            defaultStatus={
              page.transactionType === "offplan" ? "offplan" : "any"
            }
          />
        }
        preContentCta={
          page.transactionType === "offplan" ? (
            <InvestmentFinderCTA
              locationName={ctaLocationName}
              title={`Find the right off-plan investment in ${ctaLocationName}`}
              description="Compare launch prices, payment plans and growth potential with APIL Investment Finder before you shortlist your next off-plan project."
            />
          ) : undefined
        }
        baseUrl={baseUrl}
        schemaUrl={pageUrl}
        paginationSeo={paginationSeo}
      >
        {page.transactionType === "offplan" ? (
          <>
            {propertyTypes.length ? (
              <CountryPropertyTypeSection
                title="Browse Off-Plan by Property Type"
                items={propertyTypes}
              />
            ) : null}

            {page.scope === "city" &&
            communitiesHubAvailable &&
            offplanCommunities.length ? (
              <CountryCardGrid
                title={`Off-Plan Communities in ${page.cityName}`}
                actionLabel={`View all communities in ${page.cityName}`}
                actionHref={`/${page.countrySlug}/${page.citySlug}/offplan/communities`}
                items={offplanCommunities}
              />
            ) : null}

            <PropertiesSection
              title={page.hero.title}
              properties={properties}
              pagination={propertyPagination}
            />

            <ProjectsSection
              title={featuredProjectsTitle}
              actionLabel={`View all projects in ${page.cityName}`}
              actionHref={getProjectViewMoreUrl(listingContext)}
              projects={projects}
            />
          </>
        ) : (
          <>
            {propertyTypes.length ? (
              <CountryPropertyTypeSection
                title="Browse Resale by Property Type"
                items={propertyTypes}
              />
            ) : null}

            <PropertiesSection
              title={page.hero.title}
              properties={properties}
              pagination={propertyPagination}
            />

            {showRelatedCommunities ? (
              <CountryCardGrid
                title={
                  page.relatedHeading || `Top Communities in ${page.cityName}`
                }
                actionLabel={
                  communitiesHubAvailable
                    ? `View all communities in ${page.cityName}`
                    : undefined
                }
                actionHref={
                  communitiesHubAvailable
                    ? `/${page.countrySlug}/${page.citySlug}/communities`
                    : undefined
                }
                items={page.relatedCards || []}
              />
            ) : null}
          </>
        )}
      </TransactionPageTemplate>
    </>
  );
}
