import PropertiesSection from "@/components/ar_components/apil-ui/shared/PropertiesSection";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/ar_components/apil-ui/seo/Breadcrumbs";
import {
  ItemListSchema,
  WebPageSchema,
} from "@/components/ar_components/apil-ui/structured-data";
import SearchFilter from "@/ar_components/search/SearchFilter";
import type { IPropertyResponse } from "@/types/property";
import { buildCanonicalUrl } from "@/utils/commonListingContent";
import { CachedFetchAr } from "@/utils/fetchAr";
import {
  appendPropertyPaginationReference,
  buildPropertyPaginationRoute,
  getPropertyPaginationSeoState,
} from "@/utils/propertyPaginationSeo";
import { resolvePropertyListingSearchParams } from "@/utils/relatedListings";
import { withDefaultPropertySort } from "@/utils/propertySort";
import { getPropertyPaginationSchemaState } from "@/utils/structured-data";
import type { Metadata } from "next";

export const revalidate = 0;

interface VirtualToursPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const pageTitle = "جولات عقارية افتراضية";
const pageDescription =
  "استكشف العقارات المتاحة عبر جولات افتراضية غامرة وشاهد الشقق والفلل والمجتمعات قبل زيارتها شخصيًا.";

export async function generateMetadata({
  searchParams,
}: VirtualToursPageProps): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getPropertyPaginationSeoState({
    route: "/ar/virtual-tours",
    searchParams: resolvedSearchParams,
    locale: "ar",
  });
  const canonicalUrl = buildCanonicalUrl(paginationSeo.canonicalRoute);
  const englishUrl = buildCanonicalUrl(
    buildPropertyPaginationRoute("/virtual-tours", paginationSeo.page),
  );

  return {
    ...(paginationSeo.shouldNoIndex
      ? { robots: { index: false, follow: true } }
      : {}),
    title: appendPropertyPaginationReference(
      pageTitle,
      paginationSeo.page,
      "ar",
    ),
    description: appendPropertyPaginationReference(
      pageDescription,
      paginationSeo.page,
      "ar",
    ),
    keywords: "جولات افتراضية, عقارات, استكشاف عقارات, جولات ثلاثية الأبعاد",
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

export default async function VirtualTours({
  searchParams,
}: VirtualToursPageProps) {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getPropertyPaginationSeoState({
    route: "/ar/virtual-tours",
    searchParams: resolvedSearchParams,
    locale: "ar",
  });
  const paginationSchema = getPropertyPaginationSchemaState({
    route: "/ar/virtual-tours",
    paginationSeo,
    locale: "ar",
    name: "عقارات بجولات افتراضية",
    description: pageDescription,
  });
  const apiSearchParams =
    await resolvePropertyListingSearchParams(resolvedSearchParams);
  const normalizedSearchQuery = Object.fromEntries(apiSearchParams.entries());

  apiSearchParams.set("360_view", "1");
  apiSearchParams.set("per_page", "6");
  apiSearchParams.set("page", String(paginationSeo.page));

  const virtualTourProperties = await CachedFetchAr<IPropertyResponse>(
    `properties?${withDefaultPropertySort(apiSearchParams).toString()}`,
  );
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "الرئيسية", href: "/ar" },
    { label: "الإمارات", href: "/ar/uae" },
    { label: "أدوات العقار", href: "/ar/tools" },
    { label: "الجولات الافتراضية", href: "/ar/virtual-tours" },
  ];
  const propertyListId = `${paginationSchema.pageUrl}#propertylist`;

  return (
    <main className="mx-auto max-w-[1920px]">
      <WebPageSchema
        id="ar-virtual-tours-page-schema"
        schemaId={`${paginationSchema.pageUrl}#webpage`}
        url={paginationSchema.pageUrl}
        name={paginationSchema.name || "عقارات بجولات افتراضية"}
        description={paginationSchema.description || pageDescription}
        inLanguage="ar-AE"
        isPartOf={{ "@id": `${buildCanonicalUrl("/")}#website` }}
        mainEntity={{ "@id": propertyListId }}
        breadcrumb={{ "@id": `${paginationSchema.pageUrl}#breadcrumb` }}
        publisher={{ "@id": `${buildCanonicalUrl("/")}#organization` }}
      />
      {virtualTourProperties.data.length ? (
        <ItemListSchema
          id="ar-virtual-tours-property-list-schema"
          schemaId={propertyListId}
          name={paginationSchema.name || "عقارات بجولات افتراضية"}
          itemType="property"
          itemSchemaType="House"
          inferBedroomsFromUrl
          items={virtualTourProperties.data.map((property) => {
            const propertyUrl = buildCanonicalUrl(
              `/ar/property-detail/${property.slug}`,
            );

            return {
              name: property.name,
              url: propertyUrl,
              itemId: `${propertyUrl}#property`,
              price: property.price,
              priceCurrency: "AED",
              numberOfBedrooms: property.bedroom ?? undefined,
              numberOfBathroomsTotal: property.no_of_bathroom ?? undefined,
              schemaType: "House",
            };
          })}
        />
      ) : null}

      <div className="custom-container pb-10">
        <div
          className="rounded-2xl flex flex-col justify-center py-10 bg-center bg-cover"
          style={{
            backgroundImage: "url('/assets/images/property-banner.webp')",
          }}
        >
          <h1 className="text-[30px] leading-10 px-5 md:px-0 md:text-[50px] md:leading-[60px] font-semibold text-center text-white">
            استكشف العقارات بجولات افتراضية
          </h1>
          {paginationSeo.heroDescription ? (
            <p className="mx-auto mt-4 max-w-3xl px-5 text-center text-base leading-7 text-white md:px-0">
              {paginationSeo.heroDescription}
            </p>
          ) : null}
          <div className="px-5 md:px-28 mt-10 z-[710]">
            <SearchFilter
              searchParams={resolvedSearchParams}
              homePageToPropertyTypeRedirectLink="/ar/virtual-tours"
            />
          </div>
        </div>
      </div>

      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="ar-virtual-tours-breadcrumb-schema"
        schemaUrl={paginationSchema.pageUrl}
      />

      <PropertiesSection
        title="عقارات بجولات افتراضية"
        properties={virtualTourProperties.data}
        pagination={{
          currentPage: virtualTourProperties.meta.current_page,
          lastPage: virtualTourProperties.meta.last_page,
          basePath: "/ar/virtual-tours",
          queryParams: normalizedSearchQuery,
        }}
      />
    </main>
  );
}
