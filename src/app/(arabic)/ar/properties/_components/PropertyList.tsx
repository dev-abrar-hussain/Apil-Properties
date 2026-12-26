"use client";
import React, { useState } from "react";
import Link from "next/link";
import CurrencyUnitSwitcher from "./CurrencyUnit";
import PropertyCard from "@/ar_components/PropertyCard";
import { IProperty, IPropertyResponse } from "@/types/property";
import CreateAlertPopup from "@/ar_components/inquiry/CreateAlert";
import Itemlist from "../../schema/Itemlist";
import Product from "../../schema/HouseProduct";
import { useCurrency } from "@/context/CurrencyContext";
import t from "@/utils/translate";
import { DropdownIcon } from "../_components/icons";
import Pagination from "@/components/ar_components/apil-ui/shared/Pagination";
import ButtonCta from "@/ar_components/inquiry/popups/ButtonCta";
import {
  applyPropertySortToParams,
  getPropertySortFromParams,
  type PropertySortValue,
} from "@/utils/propertySort";

interface PropertyListProps {
  initialProperties: IProperty[];
  paginationMeta?: IPropertyResponse["meta"];
  propertyTypeId: string;
  searchQuery: { [key: string]: string | string[] | undefined };
  basePath?: string;
  showLuxuryCta?: boolean;
  renderSchemas?: boolean;
  schemaPageUrl?: string;
}

function getSearchQueryParams(
  searchQuery: PropertyListProps["searchQuery"],
  propertyTypeId: string,
) {
  const queryParams: Record<string, string> = {};

  Object.entries(searchQuery).forEach(([key, value]) => {
    const normalizedValue = Array.isArray(value) ? value[0] : value;

    if (normalizedValue && String(normalizedValue).trim()) {
      queryParams[key] = String(normalizedValue);
    }
  });

  if (
    queryParams["filter[property_type_id]"] === "2" ||
    queryParams["filter[property_type_ids]"] === "2"
  ) {
    delete queryParams["filter[property_type_id]"];
    queryParams["filter[property_type_ids]"] = "2,5";
  } else if (propertyTypeId) {
    if (
      propertyTypeId === "2" ||
      propertyTypeId === "sale" ||
      propertyTypeId === "buy"
    ) {
      queryParams["filter[property_type_ids]"] = "2,5";
    } else if (
      !queryParams["filter[property_type_id]"] &&
      !queryParams["filter[property_type_ids]"]
    ) {
      queryParams.property_type_slug = propertyTypeId;
    }
  }

  return queryParams;
}

function getSortHref(
  basePath: string,
  queryParams: Record<string, string>,
  sortOrder: PropertySortValue,
) {
  const params = new URLSearchParams(queryParams);

  params.delete("page");
  // Latest is the API default and therefore keeps the URL free of sort params.
  applyPropertySortToParams(params, sortOrder);

  const query = params.toString();

  return query ? `${basePath}?${query}` : basePath;
}

const PropertyList: React.FC<PropertyListProps> = ({
  initialProperties,
  paginationMeta,
  propertyTypeId,
  searchQuery,
  basePath = "/ar/properties",
  showLuxuryCta = false,
  renderSchemas = true,
  schemaPageUrl,
}: PropertyListProps) => {
  const { currency, unit, exchangeRates, setCurrency, setUnit } = useCurrency();
  const baseImageUrl = process.env.NEXT_PUBLIC_IMG_URL;
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  // const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const properties = initialProperties;
  const queryParams = getSearchQueryParams(searchQuery, propertyTypeId);
  const sortOption = getPropertySortFromParams(queryParams);

  //itemlist schema code
  const propertyTypes: {
    1: string;
    2: string;
    3: string;
  } = {
    1: "offplan",
    2: "sale",
    3: "rent",
  };
  const TypeId = Number(propertyTypeId) as 1 | 2 | 3;
  const itemlist = properties.map((property) => ({
    url: `${process.env.NEXT_PUBLIC_AR_BASE_URL || ""}/property-detail/${property.slug}`,
    name: property?.name || "اسم العقار",
    numberOfBathroomsTotal: property.no_of_bathroom || 0,
    image: `${baseImageUrl}/${
      property?.images?.[0]?.url || "default-image.jpg"
    }`,
    latitude: property.latitude ? property.latitude.toString() : "0",
    longitude: property.longitude ? property.longitude.toString() : "0",
    floorSize: property.size_sq_ft ?? 0,
    numberOfRooms: property.bedroom ? parseInt(property.bedroom, 10) : 0,
    addressRegion: property.city || undefined,
    addressLocality: property.address || property.community_area || undefined,
    price: property.price ?? 0,
    pageurl:
      schemaPageUrl ||
      `${process.env.NEXT_PUBLIC_AR_BASE_URL || ""}/properties${
        propertyTypeId ? `/${propertyTypeId}` : ""
      }`,
    pagetitle: propertyTypeId ? propertyTypes[TypeId] : "properties",
    pagelat: "25.2489912",
    pagelng: "55.3200949",
    category: property.category || property.property_type,
    country: property.country,
  }));

  // product schem code
  const luxuryProperties = properties.map((property) => ({
    url: `${process.env.NEXT_PUBLIC_AR_BASE_URL || ""}/property-detail/${property.slug}`,
    name: property?.name || "اسم العقار الافتراضي",
    numberOfBathroomsTotal: property.no_of_bathroom || 0,
    image: `${baseImageUrl}/${
      property?.images?.[0]?.url || "default-image.jpg"
    }`,
    latitude: property.latitude ? property.latitude.toString() : "0",
    longitude: property.longitude ? property.longitude.toString() : "0",
    floorSize: property.size_sq_ft ?? 0,
    numberOfRooms: property.bedroom ? parseInt(property.bedroom, 10) : 0,
    addressRegion: property.city || undefined,
    addressLocality: property.address || property.community_area || undefined,
    price: property.price ?? 0,
    pageurl:
      schemaPageUrl ||
      `${process.env.NEXT_PUBLIC_AR_BASE_URL || ""}/properties${
        propertyTypeId ? `/${propertyTypeId}` : ""
      }`,
    pagetitle: propertyTypeId ? propertyTypes[TypeId] : "properties",
    category: property.category || "منزل",
    country: property.country,
    ratingValue: 4.5,
    reviewCount: 100,
    reviewRatingValue: 4.7,
    reviewAuthor: "دانا الرومي",
    description: property.description || "قائمة عقارية من أبيل العقارية.",
  }));

  return (
    <>
      {renderSchemas && properties.length > 0 && (
        <>
          <Itemlist properties={itemlist} />
          <Product properties={luxuryProperties} />
        </>
      )}

      {/* Topbar */}
      <div className="flex flex-wrap items-center gap-3">
        <CurrencyUnitSwitcher
          setCurrency={(value) => setCurrency(value)}
          setUnit={(value) => setUnit(value)}
        />
        <div className="z-[700]">
          <CreateAlertPopup />
        </div>
        <div className="relative">
          <button
            className="flex items-center justify-between px-4 bg-white text-text text-sm h-full min-h-[36px] border border-[#DDDDDD] rounded-md"
            onClick={() =>
              setOpenDropdown((prev) => (prev === "sort" ? null : "sort"))
            }
          >
            <span className="flex items-center gap-2">
              {sortOption === "latest"
                ? "أحدث العقارات"
                : sortOption === "price-asc"
                  ? "السعر (من الأقل للأعلى)"
                  : "السعر (من الأعلى للأقل)"}
              <DropdownIcon />
            </span>
          </button>

          {openDropdown === "sort" && (
            <div className="absolute left-0 mt-1 w-full min-w-[170px] bg-white border border-gray-300 rounded-md shadow-lg z-50">
              {(
                [
                  { id: "latest", name: "أحدث العقارات" },
                  { id: "price-asc", name: "السعر (من الأقل للأعلى)" },
                  { id: "price-desc", name: "السعر (من الأعلى للأقل)" },
                ] as { id: PropertySortValue; name: string }[]
              ).map((option) => (
                <Link
                  key={option.id}
                  href={getSortHref(basePath, queryParams, option.id)}
                  onClick={() => setOpenDropdown(null)}
                  className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                >
                  {option.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* Property Filter */}
      {/* <PropertyFilter /> */}

      {/* Divider */}
      <div className="border-t border-gray-300 my-6"></div>

      {/* Properties  */}
      {properties.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 pb-10">
            {properties.map((property, index) => (
              <div key={index}>
                <PropertyCard
                  property={property}
                  currency={currency}
                  unit={unit.toLowerCase() == "sq ft" ? "ft" : "m"}
                  exchangeRates={exchangeRates}
                />
              </div>
            ))}
          </div>

          {showLuxuryCta ? (
            <div className="custom-container my-10">
              <ButtonCta
                btn_text="تواصل معنا"
                form_title="هل تبحث عن عقارات فاخرة حصرية؟ دع مستشارينا الخبراء يساعدونك في العثور على عقارك المثالي"
                source="Luxury Properties List"
              />
            </div>
          ) : null}

          {paginationMeta ? (
            <div className="pb-12 md:pb-16 pt-4">
              <Pagination
                currentPage={paginationMeta.current_page}
                lastPage={paginationMeta.last_page}
                basePath={basePath}
                queryParams={queryParams}
                navigationMode="document"
              />
            </div>
          ) : null}
        </>
      ) : (
        <div className="flex items-center justify-center">
          <h4>{t("map_view.no_properties_found")}</h4>
        </div>
      )}
    </>
  );
};

export default PropertyList;
