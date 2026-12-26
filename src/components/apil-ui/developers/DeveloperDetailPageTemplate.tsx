import type { DeveloperDetailPageData } from "@/data/developers";
import type { IProperty } from "@/types/property";
import { ChartsSection } from "@/components/charts";
import Breadcrumbs from "../seo/Breadcrumbs";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import PageHeroSection from "../shared/PageHeroSection";
import ProjectsSection from "../shared/ProjectsSection";
import PropertiesSection from "../shared/PropertiesSection";
import FAQSection from "../seo/FAQSection";
import PropertyCommunitiesFooterSection from "../shared/PropertyCommunitiesFooterSection";
import { fetchPropertyCommunitiesData } from "@/utils/propertyCommunitiesFetch";
import {
  CollectionPageSchema,
  DeveloperSchema,
  ItemListSchema,
} from "../structured-data";
import {
  buildCanonicalUrl,
  buildPropertyPaginationSchemaId,
  getPropertyPaginationSchemaState,
} from "@/utils/structured-data";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import { getDeveloperOfficialWebsite } from "@/utils/developerOfficialWebsite";

interface DeveloperDetailPageTemplateProps {
  page: DeveloperDetailPageData;
  baseUrl?: string;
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

function getPropertySchemaType(property: IProperty) {
  const value =
    `${property.category || ""} ${property.property_type || ""}`.toLowerCase();

  if (/apartment|penthouse|شقة|شقق|بنتهاوس/i.test(value)) return "Apartment";
  if (/office|land|مكتب|مكاتب|أرض|ارض|أراضي|اراضي/i.test(value)) return "Place";

  return "House";
}

function getProjectSchemaName(project: any) {
  const value = project.project_name || project.title || project.name;

  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim();
  }

  if (value && typeof value === "object") {
    return String(value.en || value.ar || value.name || value.title || "").trim();
  }

  return "";
}

function mapProjectsForSchema(projects: any[]) {
  return projects.flatMap((project) => {
    const name = getProjectSchemaName(project);
    const slug =
      typeof project.slug === "string" ? project.slug.trim() : "";

    if (!name || !slug) return [];

    const url = withTrailingSlash(buildCanonicalUrl(`/projects/${slug}`));

    return [{ name, url, itemId: `${url}#residence`, schemaType: "Residence" }];
  });
}

export default async function DeveloperDetailPageTemplate({
  page,
  baseUrl,
  propertyPagination,
  paginationSeo,
}: DeveloperDetailPageTemplateProps) {
  const propertyCommunitiesData = await fetchPropertyCommunitiesData({
    countrySlug: page.countrySlug,
    developerSlug: page.developer.slug,
  });
  const paginationSchema = getPropertyPaginationSchemaState({
    route: page.canonicalUrl || page.route,
    paginationSeo,
    name: page.developer.name,
    description: page.hero.description,
  });
  const pageUrl = withTrailingSlash(paginationSchema.pageUrl);
  const websiteId = `${buildCanonicalUrl("/")}#website`;
  const organizationId = `${pageUrl}#organization`;
  const developerOfficialWebsite = getDeveloperOfficialWebsite(
    page.developer.name,
    page.developer.slug,
  );
  const mapPropertyForSchema = (property: IProperty) => {
    const url = withTrailingSlash(
      buildCanonicalUrl(`/property-detail/${property.slug}`),
    );
    const schemaType = getPropertySchemaType(property);

    return {
      name: property.name,
      url,
      itemId: `${url}#${schemaType.toLowerCase()}`,
      schemaType,
      image: property.images?.[0]?.url,
      price: property.price,
      priceCurrency: "AED",
      numberOfBedrooms: property.bedroom ?? undefined,
      numberOfBathroomsTotal: property.no_of_bathroom ?? undefined,
    };
  };
  const propertyItems = page.properties.map((property) =>
    mapPropertyForSchema(property),
  );
  const rentPropertyItems = page.rentProperties.map((property) =>
    mapPropertyForSchema(property),
  );
  const projectsTitle = `${page.developer.name} Projects`;
  const projectItems = mapProjectsForSchema(page.projects);
  const projectsHref = `/projects?filter%5Bdeveloper_id%5D=${page.developer.id}`;

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${page.countrySlug}-${page.developer.slug}-developer-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "collectionpage")}
        name={paginationSchema.name || page.developer.name}
        description={paginationSchema.description || page.hero.description}
        url={pageUrl}
        mainEntity={{ "@id": organizationId }}
        websiteId={websiteId}
        inLanguage="en-AE"
      />
      <DeveloperSchema
        id={`${page.countrySlug}-${page.developer.slug}-developer-organization-schema`}
        name={page.developer.name}
        pageUrl={pageUrl}
        websiteUrl={developerOfficialWebsite}
        description={
          page.developer.everything_about_emaar?.about_primary_description ||
          page.developer.emaar_communities?.community_description ||
          page.hero.description
        }
      />
      {projectItems.length ? (
        <ItemListSchema
          id={`${page.countrySlug}-${page.developer.slug}-projects-schema`}
          schemaId={buildPropertyPaginationSchemaId(pageUrl, "projectlist")}
          name={projectsTitle}
          items={projectItems}
          itemType="project"
          itemSchemaType="Residence"
        />
      ) : null}
      {propertyItems.length ? (
        <ItemListSchema
          id={`${page.countrySlug}-${page.developer.slug}-properties-schema`}
          schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
          name={`Properties for Sale by ${page.developer.name}`}
          items={propertyItems}
          itemType="property"
          inferBedroomsFromUrl
        />
      ) : null}
      {rentPropertyItems.length ? (
        <ItemListSchema
          id={`${page.countrySlug}-${page.developer.slug}-rental-properties-schema`}
          schemaId={buildPropertyPaginationSchemaId(
            pageUrl,
            "rentalpropertylist",
          )}
          name={`Properties for Rent by ${page.developer.name}`}
          items={rentPropertyItems}
          itemType="property"
          inferBedroomsFromUrl
        />
      ) : null}

      <PageHeroSection
        title={page.hero.title}
        description={page.hero.description}
        image={page.hero.image}
        imageAlt={page.hero.imageAlt}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.countrySlug}-${page.developer.slug}-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      <ProjectsSection
        title={projectsTitle}
        actionLabel={
          page.projectTotal && page.projectTotal > page.projects.length
            ? `View all projects by ${page.developer.name}`
            : undefined
        }
        actionHref={
          page.projectTotal && page.projectTotal > page.projects.length
            ? projectsHref
            : undefined
        }
        projects={page.projects}
      />

      <PropertiesSection
        title={`Properties for Sale by ${page.developer.name}`}
        properties={page.properties}
        pagination={propertyPagination}
      />

      {page.rentProperties.length ? (
        <PropertiesSection
          title={`Properties for Rent by ${page.developer.name}`}
          properties={page.rentProperties}
        />
      ) : null}

      {!page.contentBlocks?.some((b) =>
        Boolean((b as any).chartMaster || (b as any).chart_master),
      ) ? (
        <div className="custom-container px-4">
          <ChartsSection
            id={`${page.countrySlug}-${page.developer.slug}-developer-chart-section`}
            eyebrow="Developer Insights"
            chartMasterData={page.chart_master_data}
            charts={page.chart_masters}
          />
        </div>
      ) : null}

      {!paginationSeo?.isSecondaryPage ? (
        <>
          {page.contentBlocks.length || page.seoContentHtml ? (
            <CountrySeoContentSection
              contentBlocks={page.contentBlocks}
              htmlContent={page.seoContentHtml}
            />
          ) : page.seoBlocks.length ? (
            <CountrySeoContentSection blocks={page.seoBlocks} />
          ) : null}

          {page.faqs.length ? (
            <FAQSection
              faqs={page.faqs}
              schemaId={`${page.countrySlug}-${page.developer.slug}-faq-schema`}
              schemaUrl={pageUrl}
              title={`${page.developer.name} FAQs`}
            />
          ) : null}
        </>
      ) : null}

      <PropertyCommunitiesFooterSection
        data={propertyCommunitiesData}
        context={{
          countrySlug: page.countrySlug,
          developerSlug: page.developer.slug,
        }}
        enabled={true}
      />
    </main>
  );
}
