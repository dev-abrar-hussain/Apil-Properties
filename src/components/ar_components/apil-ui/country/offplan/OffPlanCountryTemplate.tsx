import type { ApiBackedOffPlanCountryPageData } from "@/utils/countryOffPlanPageFetch";
import TransactionPageTemplate from "../../templates/TransactionPageTemplate";
import ProjectsSection from "../../shared/ProjectsSection";
import PropertiesSection from "../../shared/PropertiesSection";
import CountryPropertyTypeSection from "../CountryPropertyTypeSection";
import PropertySearchFilterBar from "../../shared/PropertySearchFilterBar";
import InvestmentFinderCTA from "../../shared/InvestmentFinderCTA";
import { getProjectViewMoreUrl } from "@/utils/relatedListings";
import { prefixArabicPath } from "@/utils/arabicRoutes";
import type { IProperty } from "@/types/property";
import { fetchCommonListingPropertyTypes } from "@/utils/commonListingContent";
import { CollectionPageSchema, ItemListSchema } from "../../structured-data";
import {
  buildCanonicalUrl,
  buildPropertyPaginationSchemaId,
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
      url: project.slug ? `/ar/projects/${project.slug}` : project.href,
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

function getProjectSchemaName(heading: string, countryName: string) {
  const cleanHeading = heading.replace(/^featured\s+/i, "").trim();

  if (!cleanHeading) return `مشاريع على الخارطة في ${countryName}`;

  return cleanHeading.includes(countryName) ||
    /\bin\b/i.test(cleanHeading) ||
    /(?:^|\s)في(?:\s|$)/u.test(cleanHeading)
    ? cleanHeading
    : `${cleanHeading} في ${countryName}`;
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
  const countryName = country.shortName;
  const schemaName = offPlan.hero.title || offPlan.seo.title;
  const schemaDescription = offPlan.hero.description || offPlan.seo.description;
  const paginationSchema = getPropertyPaginationSchemaState({
    route: offPlan.route,
    paginationSeo,
    locale: "ar",
    name: schemaName,
    description: schemaDescription,
  });
  const pageUrl = withTrailingSlash(paginationSchema.pageUrl);
  const websiteId = `${withTrailingSlash(buildCanonicalUrl("/ar"))}#website`;
  const organizationId = `${buildCanonicalUrl("/")}#organization`;
  const propertyTypes = await fetchCommonListingPropertyTypes({
    context: {
      countrySlug: country.slug,
      transactionType: "offplan",
      locale: "ar",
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
        inLanguage="ar-AE"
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
          name: `عقارات قيد الإنشاء في ${country.shortName}`,
        }}
      />
      <ItemListSchema
        id={`${country.slug}-offplan-property-types-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
        name="أنواع العقارات"
        items={propertyTypeItems}
        itemType="propertyType"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${country.slug}-offplan-projects-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "projects")}
        name={getProjectSchemaName(offPlan.projectsHeading, countryName)}
        items={mapProjectsForSchema(projects, country.countryName)}
        itemType="project"
        itemSchemaType="Residence"
      />
      <ItemListSchema
        id={`${country.slug}-offplan-property-list-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
        name="عقارات مختارة على الخارطة"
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
        countrySlug={country.slug}
        transactionType="offplan"
        locationName={countryName}
        filterBar={
          <PropertySearchFilterBar
            transactionType="offplan"
            countrySlug={country.slug}
            defaultStatus="offplan"
          />
        }
        preContentCta={
          <InvestmentFinderCTA
            locationName={countryName}
            title={`اعثر على الاستثمار العقاري المناسب على الخارطة في ${countryName}`}
            description="قارن أسعار الإطلاق وخطط السداد وإمكانيات النمو باستخدام أداة اكتشاف الاستثمار من APIL قبل اختيار مشروعك القادم على الخارطة."
          />
        }
        baseUrl={baseUrl}
        schemaUrl={pageUrl}
        recommended_searches={country.recommended_searches}
      >
        {propertyTypes.length ? (
          <CountryPropertyTypeSection
            title="تصفح المشاريع على الخارطة حسب نوع العقار"
            items={propertyTypes}
          />
        ) : null}

        <PropertiesSection
          title={offPlan.hero.title}
          properties={properties}
          pagination={propertyPagination}
        />

        <ProjectsSection
          title={
            offPlan.projectsHeading &&
            !/off-plan/i.test(offPlan.projectsHeading)
              ? offPlan.projectsHeading
              : `مشاريع على الخارطة في ${countryName}`
          }
          actionLabel={`عرض كل المشاريع في ${countryName}`}
          actionHref={prefixArabicPath(
            getProjectViewMoreUrl({
              countrySlug: country.slug,
              transactionType: "offplan",
              locale: "ar",
            }),
          )}
          projects={projects}
        />
      </TransactionPageTemplate>
    </>
  );
}
