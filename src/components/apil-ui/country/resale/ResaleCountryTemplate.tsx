import type { ApiBackedResaleCountryPageData } from "@/utils/countrySalePageFetch";
import type { IProperty } from "@/types/property";
import TransactionPageTemplate from "../../templates/TransactionPageTemplate";
import PropertiesSection from "../../shared/PropertiesSection";
import CountryPropertyTypeSection from "../CountryPropertyTypeSection";
import PropertySearchFilterBar from "../../shared/PropertySearchFilterBar";
import { fetchCommonListingPropertyTypes } from "@/utils/commonListingContent";
import { CollectionPageSchema, ItemListSchema } from "../../structured-data";
import {
  buildPropertyPaginationSchemaId,
  buildCanonicalUrl,
  formatItemListItems,
  getPropertyPaginationSchemaState,
} from "@/utils/structured-data";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface ResaleCountryTemplateProps {
  country: ApiBackedResaleCountryPageData;
  baseUrl?: string;
  properties: IProperty[];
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
      addressCountry:
        property.country || (countryName === "UAE" ? "AE" : countryName),
    },
  }));
}

export default async function ResaleCountryTemplate({
  country,
  baseUrl,
  properties,
  propertyPagination,
  paginationSeo,
}: ResaleCountryTemplateProps) {
  const resale = country.resale;
  const schemaName = resale.hero.title || resale.seo.title;
  const schemaDescription = resale.hero.description || resale.seo.description;
  const paginationSchema = getPropertyPaginationSchemaState({
    route: resale.route,
    paginationSeo,
    name: schemaName,
    description: schemaDescription,
  });
  const pageUrl = withTrailingSlash(paginationSchema.pageUrl);
  const websiteId = `${buildCanonicalUrl("/")}#website`;
  const propertyListItems = formatItemListItems(
    mapPropertiesForSchema(properties, country.shortName),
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
  const propertyTypes = await fetchCommonListingPropertyTypes({
    context: {
      countrySlug: country.slug,
      transactionType: "resale",
    },
    parentRoute: resale.route,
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
  // const communityItems = formatItemListItems(
  //   resale.topCommunities.map((item) => ({
  //     name: item.title,
  //     url: item.href,
  //   })),
  // ).map((item) => ({
  //   ...item,
  //   url: withTrailingSlash(item.url),
  // }));

  return (
    <>
      <CollectionPageSchema
        id={`${country.slug}-resale-collectionpage-schema`}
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
      />
      <ItemListSchema
        id={`${country.slug}-resale-property-types-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertytypes")}
        name="Property Types"
        items={propertyTypeItems}
        itemType="propertyType"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${country.slug}-resale-properties-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "propertylist")}
        name={resale.propertiesHeading}
        items={propertyListItems}
        itemType="property"
      />
      {/* <ItemListSchema
        id={`${country.slug}-resale-communities-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "communities")}
        name={resale.topCommunitiesHeading}
        items={communityItems}
        itemType="community"
        itemSchemaType="Place"
      /> */}
      <TransactionPageTemplate
        paginationSeo={paginationSeo}
        hero={resale.hero}
        breadcrumbs={resale.breadcrumbs}
        breadcrumbSchemaId={`${country.slug}-resale-breadcrumb-schema`}
        faqs={resale.faqs}
        faqSchemaId={`${country.slug}-resale-faq-schema`}
        seoBlocks={resale.seoBlocks}
        seoContentHtml={resale.seoContentHtml}
        contentBlocks={resale.contentBlocks}
        apiContentBacked={resale.apiContentBacked}
        chart_master_data={resale.chart_master_data}
        chart_masters={resale.chart_masters}
        chartSectionId={`resale-chart-section-${country.slug}`}
        filterBar={
          <PropertySearchFilterBar
            transactionType="resale"
            countrySlug={country.slug}
          />
        }
        baseUrl={baseUrl}
        schemaUrl={pageUrl}
        recommended_searches={country.recommended_searches}
        countrySlug={country.slug}
        transactionType="resale"
        locationName={country.shortName}
      >
        {propertyTypes.length ? (
          <CountryPropertyTypeSection
            title="Browse Resale by Property Type"
            items={propertyTypes}
          />
        ) : null}

        <PropertiesSection
          title={resale.hero.title}
          properties={properties}
          pagination={propertyPagination}
        />
      </TransactionPageTemplate>
    </>
  );
}
