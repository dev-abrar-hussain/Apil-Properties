import PropertiesSection from "@/components/apil-ui/shared/PropertiesSection";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import {
  ItemListSchema,
  WebPageSchema,
} from "@/components/apil-ui/structured-data";
import SearchFilter from "@/en_components/search/SearchFilter";
import type { IPropertyResponse } from "@/types/property";
import { buildCanonicalUrl } from "@/utils/commonListingContent";
import { CachedFetch } from "@/utils/fetch";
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

const pageTitle = "Dubai Property Virtual Tours | Explore Homes Online";
const pageDescription =
  "Explore Dubai properties through immersive virtual tours. View apartments, villas, and communities online and experience homes before visiting in person.";

export async function generateMetadata({
  searchParams,
}: VirtualToursPageProps): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getPropertyPaginationSeoState({
    route: "/virtual-tours",
    searchParams: resolvedSearchParams,
    locale: "en",
  });
  const canonicalUrl = buildCanonicalUrl(paginationSeo.canonicalRoute);
  const arabicUrl = buildCanonicalUrl(
    buildPropertyPaginationRoute("/ar/virtual-tours", paginationSeo.page),
  );

  return {
    ...(paginationSeo.shouldNoIndex
      ? { robots: { index: false, follow: true } }
      : {}),
    title: appendPropertyPaginationReference(
      pageTitle,
      paginationSeo.page,
      "en",
    ),
    description: appendPropertyPaginationReference(
      pageDescription,
      paginationSeo.page,
      "en",
    ),
    keywords:
      "Dubai Property Virtual Tours, Explore Homes Online, Dubai Real Estate, Real Estate Dubai",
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

export default async function VirtualTours({
  searchParams,
}: VirtualToursPageProps) {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getPropertyPaginationSeoState({
    route: "/virtual-tours",
    searchParams: resolvedSearchParams,
    locale: "en",
  });
  const paginationSchema = getPropertyPaginationSchemaState({
    route: "/virtual-tours",
    paginationSeo,
    name: "Properties with Virtual Tours",
    description: pageDescription,
  });
  const apiSearchParams =
    await resolvePropertyListingSearchParams(resolvedSearchParams);
  const normalizedSearchQuery = Object.fromEntries(apiSearchParams.entries());

  apiSearchParams.set("360_view", "1");
  apiSearchParams.set("per_page", "6");
  apiSearchParams.set("page", String(paginationSeo.page));

  const virtualTourProperties = await CachedFetch<IPropertyResponse>(
    `properties?${withDefaultPropertySort(apiSearchParams).toString()}`,
  );
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "UAE", href: "/uae" },
    { label: "Property Tools", href: "/tools" },
    { label: "Virtual Tours", href: "/virtual-tours" },
  ];
  const propertyListId = `${paginationSchema.pageUrl}#propertylist`;

  return (
    <main className="mx-auto max-w-[1920px]">
      <WebPageSchema
        id="virtual-tours-page-schema"
        schemaId={`${paginationSchema.pageUrl}#webpage`}
        url={paginationSchema.pageUrl}
        name={paginationSchema.name || "Properties with Virtual Tours"}
        description={paginationSchema.description || pageDescription}
        inLanguage="en-AE"
        isPartOf={{ "@id": `${buildCanonicalUrl("/")}#website` }}
        mainEntity={{ "@id": propertyListId }}
        breadcrumb={{ "@id": `${paginationSchema.pageUrl}#breadcrumb` }}
        publisher={{ "@id": `${buildCanonicalUrl("/")}#organization` }}
      />
      {virtualTourProperties.data.length ? (
        <ItemListSchema
          id="virtual-tours-property-list-schema"
          schemaId={propertyListId}
          name={paginationSchema.name || "Properties with Virtual Tours"}
          itemType="property"
          itemSchemaType="House"
          inferBedroomsFromUrl
          items={virtualTourProperties.data.map((property) => {
            const propertyUrl = buildCanonicalUrl(
              `/property-detail/${property.slug}`,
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
            backgroundImage: "url('/assets/images/herobanner.jpeg')",
          }}
        >
          <h1 className="text-[30px] leading-10 px-5 md:px-0 md:text-[50px] md:leading-[60px] font-semibold text-center text-white">
            Explore Properties with Virtual Tours
          </h1>
          {paginationSeo.heroDescription ? (
            <p className="mx-auto mt-4 max-w-3xl px-5 text-center text-base leading-7 text-white md:px-0">
              {paginationSeo.heroDescription}
            </p>
          ) : null}
          <div className="px-5 md:px-28 mt-10 z-[710]">
            <SearchFilter
              searchParams={resolvedSearchParams}
              homePageToPropertyTypeRedirectLink="/virtual-tours"
            />
          </div>
        </div>
      </div>

      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="virtual-tours-breadcrumb-schema"
        schemaUrl={paginationSchema.pageUrl}
      />

      <PropertiesSection
        title="Properties with Virtual Tours"
        properties={virtualTourProperties.data}
        pagination={{
          currentPage: virtualTourProperties.meta.current_page,
          lastPage: virtualTourProperties.meta.last_page,
          basePath: "/virtual-tours",
          queryParams: normalizedSearchQuery,
        }}
      />
    </main>
  );
}
