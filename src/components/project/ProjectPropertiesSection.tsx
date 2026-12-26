import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  MapPin,
  Maximize2,
} from "lucide-react";
import type { IProperty } from "@/types/property";
import type { ApiLocale } from "@/utils/fetch";
import { getProjectPropertiesListingUrl } from "@/utils/projectProperties";
import ItemListSchema, {
  type ItemListSchemaItem,
} from "@/components/apil-ui/structured-data/ItemListSchema";
import { toAbsoluteUrl } from "@/utils/structured-data/schemaUrls";
import { formatArabicNumber, formatArabicPrice } from "@/utils/arabicFormat";

interface ProjectPropertiesSectionProps {
  properties: IProperty[];
  projectName: string;
  projectSlug: string;
  locale?: ApiLocale;
}

function getPropertyImage(property: IProperty) {
  const image = property.images?.[0]?.url?.trim();

  if (!image) return "/assets/images/property1.webp";
  if (/^https?:\/\//i.test(image) || image.startsWith("/assets/")) {
    return image;
  }

  const imageBase = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/+$/, "");
  return imageBase
    ? `${imageBase}/${image.replace(/^\/+/, "")}`
    : `/${image.replace(/^\/+/, "")}`;
}

function cleanText(value?: string | null) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatPrice(price: IProperty["price"], locale: ApiLocale) {
  if (locale === "ar") {
    return formatArabicPrice(price);
  }

  const amount = Number(price);

  if (!Number.isFinite(amount) || amount <= 0) {
    return "Price on request";
  }

  const formattedAmount = new Intl.NumberFormat("en-AE", {
    maximumFractionDigits: 0,
  }).format(amount);

  return `AED ${formattedAmount}`;
}

function getBedroomLabel(property: IProperty, locale: ApiLocale) {
  const bedroom = cleanText(property.bedroom);

  if (!bedroom) return locale === "ar" ? "عند الطلب" : "On request";
  if (bedroom.toLowerCase() === "studio") {
    return locale === "ar" ? "استوديو" : "Studio";
  }

  return locale === "ar"
    ? `${formatArabicNumber(bedroom)} غرف`
    : `${bedroom} Beds`;
}

function getPropertySchemaType(property: IProperty) {
  const value =
    `${property.category || ""} ${property.property_type || ""}`.toLowerCase();

  if (/apartment|penthouse|شقة|شقق|بنتهاوس/i.test(value)) return "Apartment";
  if (/office|land|مكتب|مكاتب|أرض|ارض|أراضي|اراضي/i.test(value)) return "Place";

  return "House";
}

function parseBedrooms(bedroom?: string | number | null) {
  if (bedroom === null || bedroom === undefined) return undefined;
  if (typeof bedroom === "number") return bedroom > 0 ? bedroom : undefined;
  const match = String(bedroom).match(/\d+/);
  return match ? Number(match[0]) : undefined;
}

function parseBathrooms(bathrooms?: string | number | null) {
  if (bathrooms === null || bathrooms === undefined) return undefined;
  if (typeof bathrooms === "number")
    return bathrooms > 0 ? bathrooms : undefined;
  const match = String(bathrooms).match(/\d+/);
  return match ? Number(match[0]) : undefined;
}

export default function ProjectPropertiesSection({
  properties,
  projectName,
  projectSlug,
  locale = "en",
}: ProjectPropertiesSectionProps) {
  if (!properties.length) return null;

  const isArabic = locale === "ar";
  const viewAllUrl = getProjectPropertiesListingUrl({
    projectSlug,
    locale,
  });
  const ArrowIcon = isArabic ? ArrowLeft : ArrowRight;

  const sectionTitle = isArabic
    ? `العقارات المتاحة في ${projectName}`
    : `Properties Available in ${projectName}`;

  const projectPath = isArabic
    ? `/ar/projects/${projectSlug}`
    : `/projects/${projectSlug}`;
  const projectUrl = toAbsoluteUrl(projectPath);
  const schemaId = `${projectUrl}#propertylist`;

  const schemaItems: ItemListSchemaItem[] = properties
    .filter((property) =>
      Boolean(property.name?.trim() && property.slug?.trim()),
    )
    .map((property) => {
      const rawPath = isArabic
        ? `/ar/property-detail/${property.slug}`
        : `/property-detail/${property.slug}`;
      const propertyUrl = toAbsoluteUrl(rawPath);
      const schemaType = getPropertySchemaType(property);

      return {
        name: property.name,
        url: propertyUrl,
        itemId: `${propertyUrl}#property`,
        schemaType,
        price: property.price,
        priceCurrency: "AED",
        availability: "https://schema.org/PreOrder",
        numberOfBedrooms: parseBedrooms(property.bedroom),
        numberOfBathroomsTotal: parseBathrooms(property.no_of_bathroom),
      };
    });

  return (
    <>
      <ItemListSchema
        id={`project-${projectSlug}-properties-schema`}
        schemaId={schemaId}
        name={sectionTitle}
        items={schemaItems}
        itemType="property"
        inferBedroomsFromUrl
      />
      <section
        id="project-properties"
        className="mb-12"
        dir={isArabic ? "rtl" : "ltr"}
      >
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              {isArabic ? "عقارات المشروع" : "Project listings"}
            </p>
            <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">
              {isArabic
                ? `العقارات المتاحة في ${projectName}`
                : `Properties Available in ${projectName}`}
            </h2>
          </div>

          <Link
            href={viewAllUrl}
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-primary bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(202,166,67,0.22)] transition hover:-translate-y-0.5 hover:bg-secondary hover:shadow-[0_12px_26px_rgba(17,53,100,0.2)]"
          >
            <span>
              {isArabic
                ? `عرض جميع العقارات في ${projectName}`
                : `View all properties in ${projectName}`}
            </span>
            <ArrowIcon aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {properties.map((property) => {
            const location =
              cleanText(property.community_area) ||
              cleanText(property.address) ||
              projectName;
            const bathroomLabel = property.no_of_bathroom
              ? isArabic
                ? `${formatArabicNumber(property.no_of_bathroom)} حمام`
                : `${property.no_of_bathroom} Baths`
              : isArabic
                ? "عند الطلب"
                : "On request";
            const sizeLabel = property.size_sq_ft
              ? isArabic
                ? `${formatArabicNumber(property.size_sq_ft)} قدم مربع`
                : `${new Intl.NumberFormat("en-AE").format(property.size_sq_ft)} sq ft`
              : isArabic
                ? "المساحة عند الطلب"
                : "Size on request";
            const propertyUrl = isArabic
              ? `/ar/property-detail/${property.slug}`
              : `/property-detail/${property.slug}`;

            return (
              <Link
                key={property.id || property.slug}
                href={propertyUrl}
                dir="ltr"
                className="group flex min-h-[132px] overflow-hidden rounded-2xl border border-[#E2E6EC] bg-white shadow-[0_6px_18px_rgba(17,53,100,0.07)] transition duration-300 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-[0_12px_26px_rgba(17,53,100,0.12)]"
              >
                <div className="relative w-[35%] min-w-[108px] overflow-hidden bg-[#EEF2F6] sm:min-w-[122px]">
                  <Image
                    src={getPropertyImage(property)}
                    alt={
                      property.images?.[0]?.alt || property.name || projectName
                    }
                    fill
                    sizes="(max-width: 768px) 35vw, 150px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  {property.category ? (
                    <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-full border border-[#E5D29A] bg-[#FFF9E9]/95 px-2.5 py-1 text-[10px] font-bold capitalize text-[#765A16] shadow-sm backdrop-blur-sm">
                      {property.category}
                    </span>
                  ) : null}
                </div>

                <div
                  dir={isArabic ? "rtl" : "ltr"}
                  className="flex min-w-0 flex-1 flex-col justify-between p-3 sm:p-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-extrabold text-primary sm:text-sm">
                      {formatPrice(property.price, locale)}
                    </p>
                    <h3
                      title={property.name}
                      className="mt-1 truncate text-sm font-bold leading-5 text-[#17233A] transition group-hover:text-secondary sm:text-[15px]"
                    >
                      {property.name}
                    </h3>
                    <p className="mt-1 flex min-w-0 items-center gap-1 text-[10px] font-medium text-[#7A8290] sm:text-[11px]">
                      <MapPin
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-primary"
                      />
                      <span className="truncate">{location}</span>
                    </p>
                  </div>

                  <div className="mt-2 grid grid-cols-3 items-center gap-1 border-t border-[#EDF0F4] pt-2 text-[10px] font-semibold text-[#5D6675] sm:text-[11px]">
                    <span className="inline-flex min-w-0 items-center gap-1">
                      <BedDouble
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-secondary"
                      />
                      <span className="truncate">
                        {getBedroomLabel(property, locale)}
                      </span>
                    </span>
                    <span className="inline-flex min-w-0 items-center gap-1">
                      <Bath
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-secondary"
                      />
                      <span className="truncate">{bathroomLabel}</span>
                    </span>
                    <span className="inline-flex min-w-0 items-center gap-1">
                      <Maximize2
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-secondary"
                      />
                      <span className="truncate">{sizeLabel}</span>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
