import { FetchAr } from "@/utils/fetchAr";
import type { Metadata } from "next";
import Breadcrumbs from "../../../schema/Breadcrumb";
import PlaceSchema from "../../../schema/Place";
import type { ISeoData } from "@/types/common";
import t from "@/utils/translate";

import Image from "next/image";
import GoogleMapComponent from "./GoogleMap";
import PropertyList from "./PropertyList";
import type { IPropertyResponse } from "@/types/property";
import { buildCanonicalUrl } from "@/utils/commonListingContent";
import {
  appendPropertyPaginationReference,
  buildPropertyPaginationRoute,
  getPropertyPaginationSeoState,
} from "@/utils/propertyPaginationSeo";
import { getPropertyPaginationSchemaState } from "@/utils/structured-data";

interface IImage {
  alt: string;
  url: string;
}
export interface IAgent {
  id: number;
  name: string;
  phone_number: string;
  whatsapp_number?: string;
  email: string;
  details?: string;
  speaks?: string;
  rera_number?: string;
  experience?: number;
  image?: string;
  image_alt?: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  permalink?: string;
}

interface PropertyCardProps {
  propertyData: {
    id: number;
    name: string;
    slug: string;
    currency: string;
    unit: string;
    price?: number;
    images?: IImage[];
    bedroom?: string | null;
    no_of_bathroom?: number;
    size_sq_ft?: number;
    category?: string;
    property_type?: string;
    address?: string;
    status?: string;
    agent?: IAgent;
    virtual_tour_url?: string;
    latitude?: number;
    longitude?: number;
    city?: string;
    description?: string;
  };
  currencySymbol?: string;
  unit?: "SQ FT" | "SQ M";
  unitConversionFactor?: number;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;

  const districtResponse = await FetchAr<{ data: DistrictData }>(
    `districts/${id}?`,
  );
  const districtData: DistrictData = districtResponse?.data;
  const route = `/ar/explore-communities/district/${id}`;
  const paginationSeo = getPropertyPaginationSeoState({
    route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });
  const title = districtData?.seo_data?.meta_title ?? "صفحة تفاصيل المنطقة";
  const description =
    districtData?.seo_data?.meta_description ??
    "حول شركة أبيل العقارية في دبي";
  const canonicalUrl = buildCanonicalUrl(paginationSeo.canonicalRoute);
  const englishRoute = `/explore-communities/district/${id}`;
  const englishUrl = buildCanonicalUrl(
    buildPropertyPaginationRoute(englishRoute, paginationSeo.page),
  );

  return {
    ...(paginationSeo.shouldNoIndex
      ? { robots: { index: false, follow: true } }
      : {}),
    title: appendPropertyPaginationReference(title, paginationSeo.page, "ar"),
    description: appendPropertyPaginationReference(
      description,
      paginationSeo.page,
      "ar",
    ),
    keywords:
      districtData?.seo_data?.meta_keyword ?? "أبيل العقارية، عقارات دبي",
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: canonicalUrl,
        en: englishUrl,
        "x-default": englishUrl,
      },
    },
  };
}

interface DistrictData {
  id: number;
  slug: string;
  name: string;
  district_image: string;
  district_img_alt: string;
  district_title: string;
  district_description: string;
  banner_image: string;
  banner_img_alt: string;
  seo_data: ISeoData;
  latitude: string;
  longitude: string;
  area: string;
  density: string;
  population: string;
}

interface Property {
  id: number;
  slug: string;
  name: string;
  latitude: string;
  longitude: string;
  price: number;
  category: string;
  property_type: string;
  status: string;
  images: Array<{
    alt: string | null;
    url: string;
  }>;
}

interface DistrictDetailProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const DistrictDetail = async ({ params, searchParams }: DistrictDetailProps) => {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  const route = `/ar/explore-communities/district/${id}`;
  const paginationSeo = getPropertyPaginationSeoState({
    route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });
  const paginationSchema = getPropertyPaginationSchemaState({
    route,
    paginationSeo,
  });

  try {
    if (!id) {
      return (
        <p className="text-center text-red-500">
          خطأ: معرف المنطقة مفقود.
        </p>
      );
    }

    // Fetch district data
    const districtResponse = await FetchAr<{ data: DistrictData }>(
      `districts/${id}?`,
    );

    const districtData: DistrictData = districtResponse?.data;

    const response = await FetchAr<{
      data: PropertyCardProps["propertyData"][];
      meta?: IPropertyResponse["meta"];
    }>(
      `properties?per_page=6&page=${paginationSeo.page}&filter[district_id]=${districtData.id}&`,
    );
    const PropertyData = response.data || [];

    // Mapping the response data to match the Property interface
    const mappedProperties: Property[] = PropertyData.map((property) => ({
      id: property.id,
      slug: property.slug,
      name: property.name,
      latitude: String(property.latitude) || "0",
      longitude: String(property.longitude) || "0",
      price: property.price || 0,
      category: property.category || "غير معروف",
      property_type: property.property_type || "للبيع",
      status: property.status || "غير معروف",
      images: property.images || [{ alt: null, url: "/default-image.jpg" }],
    }));

    const breadcrumbItems = [
      {
        position: 1,
        id: process.env.NEXT_PUBLIC_AR_BASE_URL || "",
        name: t("explore_communities_district.breadcrumb_home"),
      },
      {
        position: 2,
        id: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/explore-communities/district/`,
        name: t("explore_communities_district.breadcrumb_district"),
      },
      {
        position: 3,
        id: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/explore-communities/district/${id}`,
        name: districtData?.name,
      },
    ];

    return (
      <div className="w-full">
        <PlaceSchema
          name={districtData?.name}
          description={districtData?.district_description}
          url={`${process.env.NEXT_PUBLIC_AR_BASE_URL}/explore-communities/district/${id}`}
          image={districtData?.banner_image}
          streetAddress={districtData?.name}
          latitude={districtData?.latitude}
          longitude={districtData?.longitude}
          hasMap={`https://www.google.com/maps/place/${districtData?.slug || id}`}
        />
        <Breadcrumbs items={breadcrumbItems} />

        {/* Banner Section */}
        <GoogleMapComponent
          properties={mappedProperties}
          lat={districtResponse.data.latitude}
          lng={districtResponse.data.longitude}
        />

        {/* Title */}
        <h1 className="p-6 sm:p-12 text-[24px] sm:text-[30px] md:text-[40px] text-black leading-[32px] sm:leading-[40px] md:leading-[50px] font-bold text-center">
          {districtData?.district_title || t("explore_communities_district_detail.district_title")}
        </h1>
        {paginationSeo.isSecondaryPage && districtData?.district_description ? (
          <p className="mx-auto max-w-3xl px-6 pb-8 text-center text-base leading-7 text-gray-700">
            {districtData.district_description}
          </p>
        ) : null}

        {/* District Stats */}
        <div className="flex items-center justify-center">
          <div className="flex flex-wrap justify-center gap-4 p-2 w-full sm:w-[80%]">
            {/* Area */}
            <div className="flex gap-2 items-center bg-[#E3F4F9] p-3 rounded-lg shadow-md w-full sm:w-[32%] md:w-[31%] mb-4 sm:mb-0">
              <Image
                src={"/assets/images/size.png"}
                alt={t("explore_communities_district_detail.area_icon_alt")}
                width={40}
                height={40}
                className="w-[40px] h-[40px]"
              />
              <div>
                <p className="text-gray-500 text-sm">
                  {t("explore_communities_district_detail.area_label")}
                </p>
                <p className="text-base font-semibold">{districtData?.area}</p>
              </div>
            </div>

            {/* Density */}
            <div className="flex gap-2 items-center bg-[#E3F4F9] p-3 rounded-lg shadow-md w-full sm:w-[32%] md:w-[31%] mb-4 sm:mb-0">
              <Image
                src={"/assets/images/dansity.png"}
                alt={t("explore_communities_district_detail.density_icon_alt")}
                width={40}
                height={40}
                className="w-[40px] h-[40px]"
              />
              <div>
                <p className="text-gray-500 text-sm">
                  {t("explore_communities_district_detail.density_label")}
                </p>
                <p className="text-base font-semibold">
                  {districtData?.density}
                </p>
              </div>
            </div>

            {/* Population */}
            <div className="flex gap-2 items-center bg-[#E3F4F9] p-3 rounded-lg shadow-md w-full sm:w-[32%] md:w-[31%]">
              <Image
                src={"/assets/images/Population.png"}
                alt={t("explore_communities_district_detail.population_icon_alt")}
                width={40}
                height={40}
                className="w-[40px] h-[40px]"
              />
              <div>
                <p className="text-gray-500 text-sm">
                  {t("explore_communities_district_detail.population_label")}
                </p>
                <p className="text-base font-semibold">
                  {districtData?.population}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* District Description */}
        {!paginationSeo.isSecondaryPage ? (
          <section className="flex flex-col justify-center items-center py-10 sm:py-12 md:py-12 px-4">
            <div className="w-full max-w-3xl">
              <div
                className="rich-editor-content text-center text-[16px] sm:text-[18px] leading-6 sm:leading-7 text-gray-700"
                dangerouslySetInnerHTML={{
                  __html: districtData?.district_description || t("explore_communities_district_detail.district_description"),
                }}
              />
            </div>
          </section>
        ) : null}

        {/* Properties Listing */}
        <section className="custom-container">
          <div className="border-t-4 border-double pt-8 sm:pt-10 md:pt-12 pb-14">
            <h2 className="text-[24px] sm:text-[30px] md:text-[40px] text-black leading-[32px] sm:leading-[40px] md:leading-[50px] font-bold pb-6 text-center">
               {districtData?.name } {t("explore_communities_district_detail.district_projects_title")}
            </h2>
            <div className="">
              <PropertyList
                initialProperties={PropertyData}
                slug={districtData.slug}
                paginationMeta={response.meta}
                basePath={route}
                schemaPageUrl={paginationSchema.pageUrl}
              />
            </div>
          </div>
        </section>
      </div>
    );
  } catch (error) {
    console.error("Error fetching district data:", error);
    return (
      <p className="text-center text-red-500">
        حدث خطأ أثناء تحميل تفاصيل المنطقة. يرجى المحاولة مرة أخرى لاحقاً.
      </p>
    );
  }
};

export default DistrictDetail;
