import type { ApiBackedOffPlanCountryPageData } from "@/utils/countryOffPlanPageFetch";
import TransactionPageTemplate from "../../templates/TransactionPageTemplate";
import ProjectsSection from "../../shared/ProjectsSection";
import PropertiesSection from "../../shared/PropertiesSection";
import CountryPropertyTypeSection from "../CountryPropertyTypeSection";
import PropertySearchFilterBar from "../../shared/PropertySearchFilterBar";
import InvestmentFinderCTA from "../../shared/InvestmentFinderCTA";
import { getProjectViewMoreUrl } from "@/utils/relatedListings";
import type { IProperty } from "@/types/property";
import { fetchCommonListingPropertyTypes } from "@/utils/commonListingContent";
import { CollectionPageSchema, ItemListSchema } from "../../structured-data";
import {
  buildPropertyPaginationSchemaId,
  buildCanonicalUrl,
  formatItemListItems,
  formatProjectsForItemList,
  getPropertyPaginationSchemaState,
} from "@/utils/structured-data";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface OffPlanCountryTemplateProps {
  country: ApiBackedOffPlanCountryPageData;
  baseUrl?: string;
  projects: any[];
  totalProjects?: number;
  properties?: IProperty[];
  totalProperties?: number;
  propertyPagination?: {
    currentPage: number;
    lastPage: number;
    basePath: string;
  };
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

function mapProjectsForSchema(projects: any[], countryName?: string) {
  return formatProjectsForItemList(
    projects.map((project) => ({
      name: project.project_name || project.title,
      url: project.slug ? `/projects/${project.slug}` : project.href,
      address: project.address,
      community: project.community_area,
      city: project.city,
      country: project.country || countryName,
    })),
  ).map((item) => {
    const projectUrl = withTrailingSlash(item.url);

    return {
      ...item,
      url: projectUrl,
      itemId: `${projectUrl}#residence`,
    };
  });
}

function getFeaturedProjectHeading(heading: string, fallback: string) {
  const cleanHeading = heading.trim() || fallback;

  return /^featured\b/i.test(cleanHeading)
    ? cleanHeading
    : `Featured ${cleanHeading}`;
}

function getProjectSchemaName(heading: string, countryName: string) {
  const cleanHeading = heading.replace(/^featured\s+/i, "").trim();

  if (!cleanHeading) return `Off-Plan Projects in ${countryName}`;

  return /\bin\b/i.test(cleanHeading)
    ? cleanHeading
    : `${cleanHeading} in ${countryName}`;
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

function mapPropertiesForSchema(properties: IProperty[], countryName?: string) {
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
      addressRegion: property.city,
      addressCountry: property.country || countryName,
    },
  }));
}

function hasVisibleContent(html?: string) {
  return Boolean(
    html
      ?.replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

export default async function OffPlanCountryTemplate({
  country,
  baseUrl,
  projects,
  properties = [],
  propertyPagination,
  paginationSeo,
}: OffPlanCountryTemplateProps) {
  const offPlan = country.offPlan;
  const schemaName = offPlan.hero.title || offPlan.seo.title;
  const schemaDescription = offPlan.hero.description || offPlan.seo.description;
  const paginationSchema = getPropertyPaginationSchemaState({
    route: offPlan.route,
    paginationSeo,
    name: schemaName,
    description: schemaDescription,
  });
  const pageUrl = withTrailingSlash(paginationSchema.pageUrl);
  const websiteId = `${buildCanonicalUrl("/")}#website`;
  const organizationId = `${buildCanonicalUrl("/")}#organization`;
  const propertyTypes = await fetchCommonListingPropertyTypes({
    context: {
      countrySlug: country.slug,
      transactionType: "offplan",
    },
    parentRoute: offPlan.route,
  });
  const propertyTypeItems = formatItemListItems(
    propertyTypes.map((item) => ({
      name: item.title,
      url: item.href,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const propertyListItems = formatItemListItems(
    mapPropertiesForSchema(properties, country.countryName),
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
  const filteredContentBlocks = (offPlan.contentBlocks || []).filter(
    (block) => hasVisibleContent(block.content) || block.image,
  );

  return (
    <>
      <CollectionPageSchema
        id={`${country.slug}-offplan-collectionpage-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "collectionpage")}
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
        publisher={{ "@id": organizationId }}
        about={{
          "@type": "Thing",
          "@id": `${pageUrl}#offplan`,
          name: `Off-Plan Properties in ${country.shortName}`,
        }}
      />
      <ItemListSchema
        id={`${country.slug}-offplan-property-types-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
        name="Property Types"
        items={propertyTypeItems}
        itemType="propertyType"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${country.slug}-offplan-projects-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "projects")}
        name={getProjectSchemaName(offPlan.projectsHeading, country.shortName)}
        items={mapProjectsForSchema(projects, country.countryName)}
        itemType="project"
        itemSchemaType="Residence"
      />
      <ItemListSchema
        id={`${country.slug}-offplan-property-list-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
        name="Featured Off-Plan Properties"
        items={propertyListItems}
        itemType="property"
      />
      <TransactionPageTemplate
        paginationSeo={paginationSeo}
        hero={offPlan.hero}
        breadcrumbs={offPlan.breadcrumbs}
        breadcrumbSchemaId={`${country.slug}-offplan-breadcrumb-schema`}
        faqs={offPlan.faqs}
        faqSchemaId={`${country.slug}-offplan-faq-schema`}
        seoBlocks={offPlan.seoBlocks}
        seoContentHtml={offPlan.seoContentHtml}
        contentBlocks={filteredContentBlocks}
        apiContentBacked={offPlan.apiContentBacked}
        chart_master_data={offPlan.chart_master_data}
        chart_masters={offPlan.chart_masters}
        chartSectionId={`offplan-chart-section-${country.slug}`}
        filterBar={
          <PropertySearchFilterBar
            transactionType="offplan"
            countrySlug={country.slug}
            defaultStatus="offplan"
          />
        }
        preContentCta={
          <InvestmentFinderCTA
            locationName={country.shortName}
            title={`Find the right off-plan investment in ${country.shortName}`}
            description="Compare launch prices, payment plans and growth potential with APIL Investment Finder before you shortlist your next off-plan project."
          />
        }
        baseUrl={baseUrl}
        schemaUrl={pageUrl}
        recommended_searches={country.recommended_searches}
        countrySlug={country.slug}
        transactionType="offplan"
        locationName={country.shortName}
      >
        {propertyTypes.length ? (
          <CountryPropertyTypeSection
            title="Browse Off-Plan by Property Type"
            items={propertyTypes}
          />
        ) : null}

        <PropertiesSection
          title={offPlan.hero.title}
          properties={properties}
          pagination={propertyPagination}
        />

        <ProjectsSection
          title={getFeaturedProjectHeading(
            offPlan.projectsHeading,
            `Off-Plan Projects in ${country.shortName}`,
          )}
          actionLabel={`View all projects in ${country.shortName}`}
          actionHref={getProjectViewMoreUrl({
            countrySlug: country.slug,
            transactionType: "offplan",
          })}
          projects={projects}
        />
      </TransactionPageTemplate>
    </>
  );
}
