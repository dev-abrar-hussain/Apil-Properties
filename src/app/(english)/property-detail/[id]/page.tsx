import { CachedFetch } from "@/utils/fetch";
import PropertyGallery from "@/en_components/property/gallery";
import PropertyTitle from "@/en_components/property/PropertyTitle";
import PropertyBar from "@/en_components/property/PropertyBar";
import PropertyDescription from "@/en_components/property/PropertyDescription";
import PropertyHighlights from "@/en_components/property/PropertyHighlights";
import PropertyDetails from "@/en_components/property/PropertyDetails";
import PropertyAmenities from "@/en_components/property/PropertyAmenities";
import PaymentPlan from "@/en_components/property/PaymentPlan";
import AgentCard from "@/en_components/property/Agentcard";
import Calculator from "@/en_components/property/Mcalculator";
import Broker from "@/en_components/Broker";
// import Propslider from "@/components/propslider";
import FloorPlan from "@/en_components/property/FloorPlan";
import GoogleMap from "./GoogleMap";
import PropertyDetailPageSchema from "@/components/apil-ui/structured-data/PropertyDetailPageSchema";
import ApilBreadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import {
  enLocationName,
  resolveCitySlug,
  resolveCountrySlug,
} from "@/utils/locationSlug";
import {
  fetchCommonListingContent,
  CommonListingTransactionType,
} from "@/utils/commonListingContent";
// import axios from "../../../lib/axiosInstance";
import PropertyInquiryForm from "@/en_components/inquiry/PropertyInquiryForm";
import VideoSchema from "../../schema/Video";
// import GeoCoordinatesWithMap from "./Map";
import type { IAgent } from "@/types/agent";
import type { Metadata } from "next";
import PropertyPrice from "./PropertyPrice";
import CreateAlertPopup from "@/en_components/inquiry/CreateAlert";
import { cache } from "react";
import PropertyVideo from "@/en_components/property/PropertyVideo";
import { buildCanonicalUrl } from "@/utils/structured-data";
import {
  isCommercialProperty,
  type IPropertyPurpose,
} from "@/utils/propertyPurpose";

export const revalidate = 0;

const getPropertyData = cache(async (id: string) => {
  return CachedFetch<{ data: PropertyData }>(`property/${id}`);
});

// generate metadata Single Property Pages
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  const { data } = await getPropertyData(id);

  return {
    title: data?.meta_title ?? "Single Property Page",
    description:
      data?.meta_description ??
      "About Apil Properties Real Estate Company in Dubai",
    keywords: data?.meta_keyword ?? "Apil Properties, Real Estate",
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/property-detail/${id}`,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/property-detail/${id}`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/property-detail/${id}`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/property-detail/${id}`,
      },
    },
  };
}

interface PropertyData {
  id: number;
  property_type: string;
  name: string;
  address: string;
  price: number;
  description: string;
  bedroom: number | string;
  images: { id: number; url: string }[];
  no_of_bathroom: number;
  size_sq_ft: number;
  no_of_parking: number;
  brochure: string;
  highlights: string[];
  permit_number: string;
  status: string;
  city: string;
  added_on_date: string;
  feature_and_amenities: {
    "Indoor Facility": string[];
    "Outdoor Facility": string[];
    "Lot Other Facility": string[];
  };
  payment_plans: {
    percentage: number;
    heading: string;
    sub_heading: string;
  }[];
  agent: IAgent;
  video_id: string;
  video_title: string;
  video_description: string;
  video_image: string;
  video_img_alt: string;
  video_uploade_date: string;
  video_duration: string;

  floor_plan_image: string | null;
  floor_plan_description: string;
  ["360_view"]: string;
  category: string;
  property_purpose?: IPropertyPurpose | null;
  property_purpose_id?: number | string | null;
  country?: string | { name?: string; slug?: string };
  country_slug?: string;
  community_area?: string | { name?: string; id?: number };
  community_area_id?: number | null;
  latitude: number;
  longitude: number;
  permit_qr: string;
  dld_enabled: boolean;
  project_name: string;

  meta_title: string;
  meta_description: string;
  meta_keyword: string;
  canonical_url: string;
}
interface SinglePropertyPops {
  params: Promise<{ id: string }>;
}

type NamedEntity = {
  name?: string | null;
  slug?: string | null;
  country_name?: string | null;
  city_name?: string | null;
  community_area_name?: string | null;
  property_type_name?: string | null;
  status_name?: string | null;
  category_name?: string | null;
};

type EntityValue = string | number | NamedEntity | null | undefined;

function cleanText(value?: string | number | null) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(value?: string | number | null) {
  return cleanText(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getEntityName(value: EntityValue, fallback?: string | null) {
  if (typeof value === "string" || typeof value === "number") {
    return cleanText(value) || cleanText(fallback);
  }

  if (value && typeof value === "object") {
    return (
      cleanText(
        value.name ||
          value.country_name ||
          value.city_name ||
          value.community_area_name ||
          value.property_type_name ||
          value.status_name ||
          value.category_name ||
          fallback,
      ) || ""
    );
  }

  return cleanText(fallback);
}

function getEntitySlug(value: EntityValue, fallback?: string | null) {
  if (value && typeof value === "object" && value.slug) {
    return slugify(value.slug);
  }

  return slugify(getEntityName(value, fallback));
}

function getPropertyTransaction(data: PropertyData): {
  label: string;
  slug: CommonListingTransactionType | "rent";
} {
  const rawData = data as unknown as Record<string, EntityValue>;
  const propertyType = getEntityName(rawData.property_type);
  const propertyTypeSlug = getEntitySlug(rawData.property_type);
  const combined = `${propertyType} ${propertyTypeSlug}`.toLowerCase();

  if (combined.includes("resale")) {
    return { label: "Resale", slug: "resale" };
  }

  if (combined.includes("rent")) {
    return { label: "Rent", slug: "rent" };
  }

  return { label: "Sale", slug: "sale" };
}

function buildTransactionHref({
  countrySlug,
  citySlug,
  communitySlug,
  transactionSlug,
}: {
  countrySlug: string;
  citySlug: string;
  communitySlug: string;
  transactionSlug: CommonListingTransactionType | "rent";
}) {
  if (transactionSlug === "rent") {
    return "/properties?filter%5Bproperty_type_id%5D=3";
  }

  const base =
    citySlug && communitySlug
      ? `/${countrySlug}/${citySlug}/communities/${communitySlug}`
      : citySlug
        ? `/${countrySlug}/${citySlug}`
        : `/${countrySlug}`;

  return `${base}/${transactionSlug}`;
}

function buildGlobalTransactionHref(
  transactionSlug: CommonListingTransactionType | "rent",
) {
  if (transactionSlug === "resale") {
    return "/properties?filter%5Bproperty_type_id%5D=5";
  }

  if (transactionSlug === "rent") {
    return "/properties?filter%5Bproperty_type_id%5D=3";
  }

  return "/properties?filter%5Bproperty_type_id%5D=2";
}

async function isCommonListingBacked(context: {
  countrySlug?: string;
  citySlug?: string;
  communitySlug?: string;
  transactionType?: CommonListingTransactionType;
}) {
  const content = await fetchCommonListingContent(context);
  return content.apiContentBacked !== false;
}

async function buildPropertyBreadcrumbs(
  data: PropertyData,
  id: string,
): Promise<BreadcrumbItem[]> {
  const rawData = data as unknown as Record<string, EntityValue>;
  const rawCountryName = getEntityName(rawData.country, "UAE") || "UAE";
  const countryName = enLocationName(rawCountryName);
  const countrySlug = resolveCountrySlug(
    rawData.country,
    rawData.country_slug,
    rawCountryName,
  );

  const rawCityName = getEntityName(rawData.city);
  const cityName = rawCityName ? enLocationName(rawCityName) : "";
  const citySlug = rawCityName
    ? resolveCitySlug(rawData.city, rawData.city_slug, rawCityName)
    : "";

  const communityName = getEntityName(rawData.community_area);
  const communitySlug = getEntitySlug(
    rawData.community_area,
    getEntityName(rawData.community_area_slug),
  );
  const transaction = getPropertyTransaction(data);
  const hasCommunityPage =
    Boolean(citySlug && communitySlug) &&
    (await isCommonListingBacked({
      countrySlug,
      citySlug,
      communitySlug,
    }));
  const transactionContext =
    transaction.slug === "rent"
      ? null
      : {
          countrySlug,
          citySlug: citySlug || undefined,
          communitySlug: hasCommunityPage ? communitySlug : undefined,
          transactionType: transaction.slug,
        };
  const hasTransactionPage = transactionContext
    ? await isCommonListingBacked(transactionContext)
    : false;
  const items: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: countryName, href: `/${countrySlug}` },
  ];

  if (cityName && citySlug) {
    items.push({ label: cityName, href: `/${countrySlug}/${citySlug}` });
  }

  if (cityName && citySlug && communityName && communitySlug) {
    items.push({
      label: "Communities",
      href: `/${countrySlug}/${citySlug}/communities`,
    });
  }

  if (hasCommunityPage && communityName && communitySlug && citySlug) {
    items.push({
      label: communityName,
      href: `/${countrySlug}/${citySlug}/communities/${communitySlug}`,
    });
  }

  items.push({
    label: transaction.label,
    href: hasTransactionPage
      ? buildTransactionHref({
          countrySlug,
          citySlug,
          communitySlug: hasCommunityPage ? communitySlug : "",
          transactionSlug: transaction.slug,
        })
      : buildGlobalTransactionHref(transaction.slug),
  });
  items.push({
    label: cleanText(data.name) || "Property Detail",
    href: `/property-detail/${id}`,
  });

  return items;
}

function hasListItems(items?: unknown[] | null) {
  return Array.isArray(items) && items.some((item) => Boolean(item));
}

function hasAmenities(
  amenities?: PropertyData["feature_and_amenities"] | null,
) {
  if (!amenities) return false;

  return (
    hasListItems(amenities["Indoor Facility"]) ||
    hasListItems(amenities["Outdoor Facility"]) ||
    hasListItems(amenities["Lot Other Facility"])
  );
}

function hasFloorPlan(data: PropertyData) {
  return Boolean(
    data.floor_plan_image || cleanText(data.floor_plan_description),
  );
}

function isGreeceProperty(data: PropertyData) {
  const rawData = data as unknown as Record<string, EntityValue>;
  const countrySlug = getEntitySlug(
    rawData.country,
    getEntityName(rawData.country_slug),
  );
  const countryName = getEntityName(rawData.country);

  return countrySlug === "greece" || slugify(countryName) === "greece";
}

export default async function SinglePropertyPage({
  params,
}: SinglePropertyPops) {
  const { id } = await params;
  const { data } = await getPropertyData(id);
  const rawData = data as unknown as Record<string, EntityValue>;
  const propertyCityName = enLocationName(getEntityName(rawData.city, ""));
  const propertyCountryName = enLocationName(
    getEntityName(rawData.country, ""),
  );
  const title = data?.name?.split("|")[0]?.trim();
  const propertyCommunityName =
    typeof data.community_area === "string"
      ? data.community_area
      : data.community_area?.name || null;
  const propertyCommunityId =
    data.community_area_id ||
    (typeof data.community_area === "object"
      ? data.community_area?.id || null
      : null);
  const breadcrumbItems = await buildPropertyBreadcrumbs(data, id);
  const showMortgageCalculator = !isGreeceProperty(data);
  const isCommercial = isCommercialProperty(data);
  const propertyPageUrl = buildCanonicalUrl(`/property-detail/${id}`);

  return (
    <div>
      <ApilBreadcrumbs
        items={breadcrumbItems}
        schemaId={`property-detail-${data.id}-breadcrumb-schema`}
        schemaUrl={propertyPageUrl}
      />
      {data.video_id && (
        <VideoSchema
          name={data.video_title}
          description={data.video_description}
          thumbnailUrl={data.video_id}
          uploadDate={data.video_uploade_date}
          embedUrl={data.video_id}
          duration={data.video_duration}
        />
      )}
      <PropertyDetailPageSchema
        id={`property-detail-${data.id}`}
        url={propertyPageUrl}
        websiteUrl={buildCanonicalUrl("/")}
        pageName={data.meta_title || `${data.name} for Sale`}
        pageDescription={data.meta_description || data.description}
        propertyName={data.name}
        propertyDescription={data.description || data.meta_description}
        propertyType={data.property_type}
        propertyCategory={data.category}
        images={data.images?.map((image) => image.url)}
        numberOfRooms={data.bedroom}
        numberOfBathroomsTotal={data.no_of_bathroom}
        floorSize={data.size_sq_ft}
        addressLocality={propertyCommunityName || data.address}
        addressRegion={propertyCityName}
        addressCountry={propertyCountryName}
        price={data.price}
      />

      <hr className="mx-4 md:mx-[86px]" />
      <div className="px-4 md:px-[86px] z-[101]">
        {/* Gallery */}
        <PropertyGallery
          property_id={data.id}
          property_name={data.name}
          images={data.images}
          property_type={data.property_type}
          bedroom={data.bedroom}
          virtual_tour={data["360_view"]}
          isCommercial={isCommercial}
        />
        <div className="flex flex-wrap lg:flex-nowrap justify-between gap-7">
          <div className="w-full lg:w-[70%]">
            <div className="flex flex-wrap justify-between items-center w-full">
              <p className="text-sm sm:text-base text-gray-600">
                Unit Reference: {data?.id || "N/A"}
              </p>
              <CreateAlertPopup
                communityName={propertyCommunityName}
                communityId={propertyCommunityId}
              />
            </div>
            <h1 className="text-xl sm:text-3xl font-bold text-[#333333]">
              {data?.name || "Property Title"}
            </h1>
            <div className="flex gap-3 text-sm sm:text-base text-gray-600 py-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="24"
                viewBox="0 0 18 24"
              >
                <path
                  id="Path_11"
                  data-name="Path 11"
                  d="M17,0A9.012,9.012,0,0,0,8,9c0,6.461,8.385,14.554,8.741,14.895a.371.371,0,0,0,.517,0C17.615,23.554,26,15.461,26,9A9.012,9.012,0,0,0,17,0Zm0,13.125A4.125,4.125,0,1,1,21.125,9,4.125,4.125,0,0,1,17,13.125Z"
                  transform="translate(-8)"
                  fill="#999"
                />
              </svg>
              <div
                className="rich-editor-content "
                dangerouslySetInnerHTML={{ __html: data?.address || "N/A" }}
              />
            </div>
            {/* property Price */}

            <PropertyPrice price={data.price} />

            {/* Title area */}
            <PropertyTitle
              propertyData={{
                id: data.id,
                name: data.name,
                address: data.address,
                price: data.price,
                status: data.status,
                downPayment: data.payment_plans[0]?.percentage,
              }}
            />

            {/* Property Bar */}
            <PropertyBar
              bedroom={data.bedroom}
              no_of_bathroom={data.no_of_bathroom}
              size_sq_ft={data.size_sq_ft}
              no_of_parking={data.no_of_parking}
              property_id={data.id}
              // brochureUrl={data.brochure}
              isCommercial={isCommercial}
            />
            {/* Property Description */}
            <PropertyDescription description={data.description} />
            {/* Property Highlights */}
            {hasListItems(data.highlights) && (
              <PropertyHighlights highlights={data.highlights} />
            )}
            {/* Property Details */}
            <PropertyDetails
              title={title}
              propertyData={{
                id: data.id,
                permit_number: data.permit_number,
                property_type: data.property_type,
                status: data.status,
                city: data.city,
                name: data.project_name,
                added_on_date: data.added_on_date,
                permit_qr: data.permit_qr,
                dld_enabled: data.dld_enabled,
              }}
            />
            {hasAmenities(data.feature_and_amenities) && (
              <PropertyAmenities
                amenities={data.feature_and_amenities}
                title={title}
              />
            )}
            {/* Floor Plan */}
            {hasFloorPlan(data) && (
              <FloorPlan
                bedroom={data.bedroom}
                no_of_bathroom={data.no_of_bathroom}
                isCommercial={isCommercial}
                floor_plan_image={data.floor_plan_image}
                floor_plan_description={data.floor_plan_description}
                title={title}
              />
            )}
            {/* PaymentPlan */}
            {hasListItems(data.payment_plans) && (
              <PaymentPlan
                title={title}
                paymentPlans={data.payment_plans.map((plan) => ({
                  percentage: plan.percentage,
                  heading: plan.heading,
                  sub_heading: plan.sub_heading,
                }))}
              />
            )}
          </div>
          {/* Side bar */}
          <div className="w-full lg:w-[30%] mb-10">
            <AgentCard
              useParagraphTags
              agentData={{
                id: data.agent.id,
                name: data.agent.name,
                phone_number: data.agent.phone_number,
                email: data.agent.email,
                image: data.agent.image,
                whatsapp_number: data.agent.whatsapp_number,
              }}
            />
            <div className="sticky top-2">
              <PropertyInquiryForm
                useParagraphTags
                source="Property Detail"
                propertyId={data.id}
              />
            </div>
          </div>
        </div>
        {data.video_id && (
          <PropertyVideo
            video_id={data.video_id}
            title={cleanText(data.video_title) || title}
            subtitle={cleanText(data.video_description)}
            image={data.video_image}
          />
        )}

        {showMortgageCalculator && (
          <Calculator
            key={`${data.id}-${data.price}-${data.status}`}
            purchasePrice={data?.price || 0}
            status={data.status}
            down_payment={data.payment_plans[0]?.percentage}
          />
        )}
        <div className="pb-12">
          <h2 className="text-[22px] leading-7 text-black font-bold pb-5">
            Explore the Area
          </h2>
          {/* <GeoCoordinatesWithMap
            address={data.address}
            city={data.city}
            lat={data.latitude}
            lng={data.longitude}
          /> */}
          <GoogleMap lat={data.latitude || 0} lng={data.longitude || 0} />
        </div>
        {/* Similar projects */}
        {/* <div className="pb-20">
          <div className="">
            <h1
              className="text-[28px] leading-[36px] font-bold md:text-[40px] md:leading-[48px] 
                        md:text-left text-center"
            >
              Similar Properties to Buy
            </h1>
          </div>

          <div className="flex justify-center space-x-4 md:space-x-8 mt-6 md:mt-8">
            <Propslider /> 
          </div>
        </div> */}
        {/* Brokers */}
        <Broker />
      </div>
    </div>
  );
}
