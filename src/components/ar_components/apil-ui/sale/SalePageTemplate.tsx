import type { SalePageData } from "@/data/ar/salePages";
import type { IProperty } from "@/types/property";
import { getProjectViewMoreUrl } from "@/utils/relatedListings";
import { prefixArabicPath } from "@/utils/arabicRoutes";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountryPropertyTypeSection from "../country/CountryPropertyTypeSection";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import PageHeroSection from "../shared/PageHeroSection";
import PropertySearchFilterBar from "../shared/PropertySearchFilterBar";
import ProjectsSection from "../shared/ProjectsSection";
import PropertiesSection from "../shared/PropertiesSection";
import PropertyCommunitiesFooterSection from "@/components/ar_components/apil-ui/shared/PropertyCommunitiesFooterSection";
import { fetchArabicPropertyCommunitiesData } from "@/utils/propertyCommunitiesFetch";
import { fetchCommonListingPropertyTypes } from "@/utils/commonListingContent";
import { ChartsSection } from "@/components/charts";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";
import {
  buildPropertyPaginationSchemaId,
  buildCanonicalUrl,
  formatItemListItems,
  formatProjectsForItemList,
  getPropertyPaginationSchemaState,
} from "@/utils/structured-data";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface SalePageTemplateProps {
  page: SalePageData;
  baseUrl?: string;
  offPlanProjects?: any[];
  resaleProperties?: IProperty[];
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
  if (value.includes("villa") || value.includes("townhouse")) return "House";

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

function mapProjectsForSchema(
  projects: any[],
  cityName?: string,
  countryName?: string,
) {
  return projects.map((project) => ({
    name: project.project_name || project.name,
    url: project.slug
      ? `/ar/projects/${project.slug}`
      : project.url || project.href,
    address: project.address,
    community: project.community_area,
    city: project.city || cityName,
    country: project.country || countryName,
  }));
}

export default async function SalePageTemplate({
  page,
  baseUrl,
  offPlanProjects = [],
  resaleProperties = [],
  propertyPagination,
  paginationSeo,
}: SalePageTemplateProps) {
  const locationName = page.shortLocationName;
  const citySlug = page.scope === "city" ? page.slug : page.citySlug;
  const showFooterCommunities =
    page.scope === "country" || Boolean(page.recommended_searches && citySlug);
  const propertyCommunitiesData = showFooterCommunities
    ? await fetchArabicPropertyCommunitiesData({
        countrySlug: page.countrySlug,
        citySlug,
        communitySlug:
          page.scope === "community" ? page.slug : page.communitySlug,
        transactionType: "sale",
        locationName,
      })
    : null;
  const listingContext = {
    countrySlug: page.countrySlug,
    countryId: page.countryId,
    citySlug: page.scope === "city" ? page.slug : page.citySlug,
    communitySlug: page.scope === "community" ? page.slug : page.communitySlug,
    transactionType: "sale" as const,
    locale: "ar" as const,
  };
  const projectsHref = prefixArabicPath(getProjectViewMoreUrl(listingContext));
  const renderCountrySaleSchemas = page.scope === "country";
  const renderCitySaleSchemas = page.scope === "city";
  const renderCommunitySaleSchemas = page.scope === "community";
  const schemaName = page.hero.title || page.seo.title;
  const schemaDescription = page.hero.description || page.seo.description;
  const paginationSchema = getPropertyPaginationSchemaState({
    route: page.canonicalUrl || page.route,
    paginationSeo,
    locale: "ar",
    name: schemaName,
    description: schemaDescription,
  });
  const pageUrl = withTrailingSlash(paginationSchema.pageUrl);
  const websiteId = `${buildCanonicalUrl("/", baseUrl)}#website`;
  const cityAboutId = `${withTrailingSlash(
    buildCanonicalUrl(`/${page.countrySlug}/${page.slug}`, baseUrl),
  )}#city`;
  const schemaCountryName = page.breadcrumbs.find((item) =>
    item.href
      ?.split(/[?#]/)[0]
      .replace(/\/+$/, "")
      .endsWith(`/${page.countrySlug}`),
  )?.label;
  const schemaCityName = page.citySlug
    ? page.breadcrumbs.find((item) =>
        item.href
          ?.split(/[?#]/)[0]
          .replace(/\/+$/, "")
          .endsWith(`/${page.citySlug}`),
      )?.label || (page.scope === "city" ? page.locationName : undefined)
    : undefined;
  const propertyTypes = await fetchCommonListingPropertyTypes({
    context: {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: page.communitySlug,
      transactionType: "sale",
      locale: "ar",
    },
    parentRoute: page.route,
  });
  const propertyTypeListItems = formatItemListItems(
    propertyTypes.map((item) => ({
      name: item.title,
      url: item.href,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const propertyListItems = formatItemListItems(
    mapPropertiesForSchema(resaleProperties, schemaCityName, schemaCountryName),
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
  const projectListItems = formatProjectsForItemList(
    mapProjectsForSchema(offPlanProjects, schemaCityName, schemaCountryName),
  ).map((item) => {
    const itemUrl = withTrailingSlash(item.url);

    return {
      ...item,
      url: itemUrl,
      itemId: `${itemUrl}#residence`,
    };
  });

  const cityProjectListItems = formatProjectsForItemList(
    mapProjectsForSchema(offPlanProjects, schemaCityName, schemaCountryName),
  ).map((item) => ({
    name: item.name,
    url: withTrailingSlash(item.url),
    address: item.address,
  }));

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      {renderCountrySaleSchemas ? (
        <>
          <CollectionPageSchema
            id={`${page.countrySlug}-${page.slug}-sale-collectionpage-schema`}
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
            id={`${page.countrySlug}-${page.slug}-sale-property-types-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
            name="أنواع العقارات"
            items={propertyTypeListItems}
            itemType="propertyType"
            itemShape="flat"
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.slug}-sale-property-list-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
            name={`عقارات شائعة في ${locationName}`}
            items={propertyListItems}
            itemType="property"
            inferBedroomsFromUrl
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.slug}-sale-featured-projects-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "featuredprojects",
            )}
            name={`مشاريع على الخارطة شائعة في ${locationName}`}
            items={projectListItems}
            itemType="project"
            itemSchemaType="Residence"
          />
        </>
      ) : null}
      {renderCitySaleSchemas ? (
        <>
          <CollectionPageSchema
            id={`${page.countrySlug}-${page.slug}-sale-city-collectionpage-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "collectionpage",
            )}
            name={paginationSchema.name || schemaName}
            description={paginationSchema.description || schemaDescription}
            url={pageUrl}
            websiteId={websiteId}
            about={{ "@id": cityAboutId }}
            inLanguage="ar-AE"
            mainEntity={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "propertylist"),
            }}
            breadcrumb={{
              "@id": buildPropertyPaginationSchemaId(pageUrl, "breadcrumb"),
            }}
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.slug}-sale-city-property-types-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
            name="أنواع العقارات"
            items={propertyTypeListItems}
            itemType="propertyType"
            itemShape="flat"
          />

          <ItemListSchema
            id={`${page.countrySlug}-${page.slug}-sale-offplan-projects-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "offplanprojects",
            )}
            name={`مشاريع على الخارطة شائعة في ${locationName}`}
            items={cityProjectListItems}
            itemType="project"
            itemSchemaType="Residence"
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.slug}-sale-property-list-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
            name={`عقارات شائعة في ${locationName}`}
            items={propertyListItems}
            itemType="property"
            inferBedroomsFromUrl
          />
        </>
      ) : null}
      {renderCommunitySaleSchemas ? (
        <>
          <CollectionPageSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.slug}-sale-collectionpage-schema`}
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
            id={`${page.countrySlug}-${page.citySlug}-${page.slug}-sale-property-types-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
            name="أنواع العقارات"
            items={propertyTypeListItems}
            itemType="propertyType"
            itemShape="flat"
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.slug}-sale-property-list-schema`}
            schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
            name={`عقارات شائعة في ${locationName}`}
            items={propertyListItems}
            itemType="property"
            inferBedroomsFromUrl
          />
          <ItemListSchema
            id={`${page.countrySlug}-${page.citySlug}-${page.slug}-sale-offplan-projects-schema`}
            schemaId={buildPropertyPaginationSchemaId(
              pageUrl,
              "offplanprojects",
            )}
            name={`مشاريع على الخارطة شائعة في ${locationName}`}
            items={projectListItems}
            itemType="project"
            itemSchemaType="Residence"
          />
        </>
      ) : null}

      <PageHeroSection
        title={page.hero.title}
        description={page.hero.description}
        image={page.hero.image}
        imageAlt={page.hero.imageAlt}
      />

      <PropertySearchFilterBar
        transactionType="sale"
        countrySlug={page.countrySlug}
        citySlug={page.citySlug}
        defaultCity={page.scope === "city" ? page.locationName : undefined}
        defaultCommunity={
          page.scope === "community" ? page.locationName : undefined
        }
        defaultCommunitySlug={page.communitySlug}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.countrySlug}-${page.slug}-sale-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      {propertyTypes.length ? (
        <CountryPropertyTypeSection
          title="تصفح حسب نوع العقار"
          items={propertyTypes}
        />
      ) : null}

      <PropertiesSection
        title={page.hero.title}
        properties={resaleProperties}
        pagination={propertyPagination}
      />

      <ProjectsSection
        title={`مشاريع على الخارطة شائعة في ${locationName}`}
        actionLabel={`عرض كل المشاريع في ${locationName}`}
        actionHref={projectsHref}
        projects={offPlanProjects}
      />

      {!page.contentBlocks?.some((b) =>
        Boolean((b as any).chartMaster || (b as any).chart_master),
      ) ? (
        <div className="custom-container px-4">
          <ChartsSection
            locale="ar-AE-u-nu-arab"
            id={`sale-chart-section-${page.countrySlug}-${page.slug}`}
            eyebrow="بيانات سوق العقارات"
            chartMasterData={(page as any).chart_master_data}
            charts={(page as any).chart_masters}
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
              schemaId={`${page.countrySlug}-${page.slug}-sale-faq-schema`}
              schemaUrl={pageUrl}
            />
          ) : null}
        </>
      ) : null}

      <PropertyCommunitiesFooterSection
        data={propertyCommunitiesData}
        context={{
          countrySlug: page.countrySlug,
          citySlug: page.scope === "city" ? page.slug : page.citySlug,
          communitySlug:
            page.scope === "community" ? page.slug : page.communitySlug,
          transactionType: "sale",
          locationName,
        }}
        enabled={showFooterCommunities}
        locale="ar"
      />
    </main>
  );
}
