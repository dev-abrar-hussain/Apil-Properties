import { IProperty, IPropertyResponse } from "@/types/property";
import { FetchAr } from "@/utils/fetchAr";
import PropertyList from "./_components/PropertyList";
import type { Metadata } from "next";
import SearchFilter from "@/ar_components/search/SearchFilter";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/ar_components/apil-ui/seo/Breadcrumbs";
import { resolvePropertyListingSearchParams } from "@/utils/relatedListings";
import { withDefaultPropertySort } from "@/utils/propertySort";
import LeadForm from "@/ar_components/inquiry/popups/SalePageCta";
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
} from "@/components/ar_components/apil-ui/structured-data";
import { sanitizeSchemaText } from "@/utils/structured-data/schemaText";

const propertiesMetadata = {
  title: "عقارات للبيع والإيجار | أبيل العقارية",
  description:
    "استكشف العقارات المتاحة للبيع والإيجار عبر البلدان والمدن المتوفرة. قم بالتصفية حسب الموقع والميزانية وغرف النوم ونوع العقار والحالة.",
  keywords: "عقارات للبيع، عقارات للإيجار، قوائم عقارية، بحث عن عقارات",
};

const propertiesSchemaName = "عقارات للبيع في الإمارات العربية المتحدة";
const propertiesSchemaDescription =
  "تصفح العقارات المتاحة للبيع في الإمارات العربية المتحدة، بما في ذلك الفلل والشقق والبنتهاوس والتاون هاوس، مع الأسعار والمساحات وتفاصيل الموقع.";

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
    route: "/ar/properties",
    searchParams: resolvedSearchParams,
    locale: "ar",
  });
  const indexability = getListingIndexabilityState(resolvedSearchParams);
  const metadataPage = indexability.isIndexable ? paginationSeo.page : 1;
  const canonicalUrl = buildCanonicalUrl(
    indexability.isIndexable ? paginationSeo.canonicalRoute : "/ar/properties",
  );
  const englishUrl = buildCanonicalUrl(
    buildPropertyPaginationRoute("/properties", metadataPage),
  );

  return {
    title: appendPropertyPaginationReference(
      propertiesMetadata.title,
      metadataPage,
      "ar",
    ),
    description: appendPropertyPaginationReference(
      propertiesMetadata.description,
      metadataPage,
      "ar",
    ),
    keywords: propertiesMetadata.keywords,
    robots: {
      index: indexability.isIndexable,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: englishUrl,
        ar: canonicalUrl,
        "x-default": englishUrl,
      },
    },
  };
}

const PropertiesPage = async ({ searchParams }: PropertiesPageProps) => {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getPropertyPaginationSeoState({
    route: "/ar/properties",
    searchParams: resolvedSearchParams,
    locale: "ar",
  });
  const paginationSchema = getPropertyPaginationSchemaState({
    route: "/ar/properties",
    paginationSeo,
    locale: "ar",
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
    await FetchAr<IPropertyResponse>(`properties?${searchParamsData}`);

  const initialProperties: IProperty[] = resInitialProperties.data;
  const itemlist = initialProperties.map((property) => {
    const propertyUrl = buildCanonicalUrl(
      `/ar/property-detail/${property.slug}`,
    );

    return {
      url: propertyUrl,
      name: property?.name || "عقار للبيع",
      numberOfBathroomsTotal: property.no_of_bathroom || 0,
      numberOfBedrooms: property.bedroom
        ? parseInt(property.bedroom, 10)
        : undefined,
      price: property.price ?? 0,
      itemId: `${propertyUrl}#property`,
      schemaType: getPropertySchemaType(property),
    };
  });

  // Breadcrumb schema data
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "الرئيسية", href: "/ar" },
    { label: "العقارات", href: "/ar/properties" },
  ];

  return (
    <main className="max-w-[1920px] mx-auto">
      <CollectionPageSchema
        id="ar-properties-collectionpage-schema"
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
          id="ar-properties-itemlist-schema"
          schemaId={`${paginationSchema.pageUrl}#propertylist`}
          name={paginationSchema.name || propertiesSchemaName}
          items={itemlist}
          itemType="property"
        />
      ) : null}

      {showCTAPopup ? (
        <LeadForm
          autoOpen={true}
          form_title="سنرسل لك تفاصيل العقار كاملة عبر واتساب"
          source={`Email -${ctaSource}`}
        />
      ) : null}

      <div className="custom-container pb-10">
        <div
          className="rounded-2xl flex flex-col justify-center py-10 bg-center bg-cover"
          style={{
            backgroundImage: `url('/assets/images/property-banner.webp')`,
          }}
        >
          <h1 className="text-[30px] leading-10 px-5 md:px-0 md:text-[50px] md:leading-[60px] font-semibold text-center text-white">
            استكشف العقارات عبر المواقع المتاحة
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
        schemaId="ar-properties-breadcrumb-schema"
        schemaUrl={paginationSchema.pageUrl}
      />

      <div className="custom-container z-[200]">
        <PropertyList
          initialProperties={initialProperties}
          paginationMeta={resInitialProperties.meta}
          propertyTypeId=""
          searchQuery={normalizedSearchQuery}
          basePath="/ar/properties"
          renderSchemas={false}
          schemaPageUrl={paginationSchema.pageUrl}
        />
      </div>
    </main>
  );
};

export default PropertiesPage;
