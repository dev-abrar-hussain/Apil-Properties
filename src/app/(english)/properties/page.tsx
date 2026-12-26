import { IProperty, IPropertyResponse } from "@/types/property";
import { Fetch } from "@/utils/fetch";
import PropertiesSection from "@/components/apil-ui/shared/PropertiesSection";
import type { Metadata } from "next";
import SearchFilter from "@/en_components/search/SearchFilter";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import LeadForm from "@/en_components/inquiry/popups/SalePageCta";
import { resolvePropertyListingSearchParams } from "@/utils/relatedListings";
import { withDefaultPropertySort } from "@/utils/propertySort";
import { buildCanonicalUrl } from "@/utils/commonListingContent";
import {
  appendPropertyPaginationReference,
  buildPropertyPaginationRoute,
  getPropertyPaginationSeoState,
} from "@/utils/propertyPaginationSeo";
import { getListingIndexabilityState } from "@/utils/listingPaginationSeo";
import { getPropertyPaginationSchemaState } from "@/utils/structured-data";
import {
  CollectionPageSchema,
  ItemListSchema,
} from "@/components/apil-ui/structured-data";
import { sanitizeSchemaText } from "@/utils/structured-data/schemaText";

const propertiesMetadata = {
  title: "Properties for Sale & Rent | APIL Properties",
  description:
    "Explore properties for sale and rent across available countries and cities. Filter by location, budget, bedrooms, property type, and status to find suitable listings.",
  keywords:
    "properties for sale, properties for rent, real estate listings, property search",
};

const propertiesSchemaName = "Properties for Sale in UAE";
const propertiesSchemaDescription =
  "Browse available properties for sale in UAE including villas, apartments, penthouses and townhouses with prices, sizes and location details.";

function getPropertySchemaType(property: IProperty) {
  const propertyType = sanitizeSchemaText(
    `${property.category || ""} ${property.property_type || ""}`,
  ).toLowerCase();

  return /apartment|penthouse|duplex|flat|studio|شقة|بنتهاوس|دوبلكس|استوديو/i.test(
    propertyType,
  )
    ? "Apartment"
    : "House";
}

interface PropertiesPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({
  searchParams,
}: PropertiesPageProps): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getPropertyPaginationSeoState({
    route: "/properties",
    searchParams: resolvedSearchParams,
    locale: "en",
  });
  const indexability = getListingIndexabilityState(resolvedSearchParams);
  const metadataPage = indexability.isIndexable ? paginationSeo.page : 1;
  const canonicalUrl = buildCanonicalUrl(
    indexability.isIndexable ? paginationSeo.canonicalRoute : "/properties",
  );
  const arabicUrl = buildCanonicalUrl(
    buildPropertyPaginationRoute("/ar/properties", metadataPage),
  );

  return {
    title: appendPropertyPaginationReference(
      propertiesMetadata.title,
      metadataPage,
      "en",
    ),
    description: appendPropertyPaginationReference(
      propertiesMetadata.description,
      metadataPage,
      "en",
    ),
    keywords: propertiesMetadata.keywords,
    robots: {
      index: indexability.isIndexable,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: canonicalUrl,
        ar: arabicUrl,
        "x-default": canonicalUrl,
      },
    },
  };
}

const PropertiesPage = async ({ searchParams }: PropertiesPageProps) => {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getPropertyPaginationSeoState({
    route: "/properties",
    searchParams: resolvedSearchParams,
    locale: "en",
  });
  const paginationSchema = getPropertyPaginationSchemaState({
    route: "/properties",
    paginationSeo,
    name: propertiesSchemaName,
    description: propertiesSchemaDescription,
  });
  const ctaSource = resolvedSearchParams?.email as string | undefined;
  const showCTAPopup = ctaSource === "1";

  const apiSearchParams =
    await resolvePropertyListingSearchParams(resolvedSearchParams);
  const searchParamsData = withDefaultPropertySort(apiSearchParams).toString();
  const normalizedSearchQuery = Object.fromEntries(apiSearchParams.entries());

  // Fetch initial properties (both rent and sale)
  const resInitialProperties: IPropertyResponse =
    await Fetch<IPropertyResponse>(`properties?${searchParamsData}`);

  const initialProperties: IProperty[] = resInitialProperties.data;
  const itemlist = initialProperties.map((property) => ({
    url: buildCanonicalUrl(`/property-detail/${property.slug}`),
    name: property?.name || "Default Name",
    numberOfBathroomsTotal: property.no_of_bathroom || 0,
    numberOfBedrooms: property.bedroom
      ? parseInt(property.bedroom, 10)
      : undefined,
    price: property.price ?? 0,
    itemId: `${buildCanonicalUrl(`/property-detail/${property.slug}`)}#property`,
    schemaType: getPropertySchemaType(property),
  }));

  // Breadcrumb schema data
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Properties", href: "/properties" },
  ];

  return (
    <main className="max-w-[1920px] mx-auto">
      <CollectionPageSchema
        id="properties-collectionpage-schema"
        schemaId={`${paginationSchema.pageUrl}#collectionpage`}
        name={paginationSchema.name || propertiesSchemaName}
        description={
          paginationSchema.description || propertiesSchemaDescription
        }
        url={paginationSchema.pageUrl}
        websiteId={`${buildCanonicalUrl("/")}#website`}
        mainEntity={{
          "@id": `${paginationSchema.pageUrl}#propertylist`,
        }}
        breadcrumb={{
          "@id": `${paginationSchema.pageUrl}#breadcrumb`,
        }}
        publisher={{
          "@id": `${buildCanonicalUrl("/")}#organization`,
        }}
      />

      {itemlist.length ? (
        <ItemListSchema
          id="properties-itemlist-schema"
          schemaId={`${paginationSchema.pageUrl}#propertylist`}
          name={paginationSchema.name || propertiesSchemaName}
          items={itemlist}
          itemType="property"
        />
      ) : null}

      {/* CTA Popup using updated LeadForm */}
      {showCTAPopup && (
        <LeadForm
          autoOpen={true}
          form_title="We Will Share Complete Property Details on WhatsApp"
          source={`Email -${ctaSource}`}
        />
      )}

      <div className="custom-container pb-10">
        <div
          className="rounded-2xl flex flex-col justify-center py-10 bg-center bg-cover"
          style={{
            backgroundImage: `url('/assets/images/herobanner.jpeg')`,
          }}
        >
          <h1 className="text-[30px] leading-10 px-5 md:px-0 md:text-[50px] md:leading-[60px] font-semibold text-center text-white">
            Discover Properties That Match Your Vision
          </h1>
          {paginationSeo.heroDescription ? (
            <p className="mx-auto mt-4 max-w-3xl px-5 text-center text-base leading-7 text-white md:px-0">
              {paginationSeo.heroDescription}
            </p>
          ) : null}
          <div className="px-5 md:px-28 mt-10 z-[710]">
            <SearchFilter searchParams={resolvedSearchParams} />
          </div>
        </div>
      </div>

      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="properties-breadcrumb-schema"
        schemaUrl={paginationSchema.pageUrl}
      />

      <PropertiesSection
        title="Properties"
        properties={initialProperties}
        pagination={{
          currentPage: resInitialProperties.meta.current_page,
          lastPage: resInitialProperties.meta.last_page,
          basePath: "/properties",
          queryParams: normalizedSearchQuery,
        }}
      />
    </main>
  );
};

export default PropertiesPage;
