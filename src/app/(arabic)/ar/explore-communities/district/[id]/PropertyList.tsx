"use client";
import React from "react";
import PropertyCard from "@/ar_components/PropertyCard";
import { IProperty, IPropertyResponse } from "@/types/property";
import Itemlist from "../../../schema/Itemlist";
import Product from "../../../schema/HouseProduct";
import { useCurrency } from "@/context/CurrencyContext";
import Pagination from "@/components/ar_components/apil-ui/shared/Pagination";
import t from "@/utils/translate";

interface PropertyListProps {
  initialProperties: IProperty[];
  slug: string;
  paginationMeta?: IPropertyResponse["meta"];
  basePath: string;
  schemaPageUrl: string;
}

const PropertyList: React.FC<PropertyListProps> = ({
  initialProperties,
  slug,
  paginationMeta,
  basePath,
  schemaPageUrl,
}: PropertyListProps) => {
  const properties = initialProperties;
  const { currency, unit, exchangeRates } = useCurrency();

  const imageurl = process.env.NEXT_PUBLIC_IMG_URL;
  //itemlist schema code
  const itemlist = properties.map((property) => ({
    url: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/property-detail/${property.slug}`,
    name: property?.name || "اسم افتراضي",
    numberOfBathroomsTotal: property.no_of_bathroom || 0,
    image: `${imageurl}/${property?.images?.[0]?.url || "default-image.jpg"}`,
    latitude: property.latitude ? property.latitude.toString() : "0",
    longitude: property.longitude ? property.longitude.toString() : "0",
    floorSize: property.size_sq_ft ?? 0,
    numberOfRooms: property.bedroom ? parseInt(property.bedroom, 10) : 0,
    addressRegion: property.city || undefined,
    addressLocality: property.address || property.community_area || undefined,
    price: property.price ?? 0,
    pageurl: schemaPageUrl,
    pagetitle: `${slug} `,
    pagelat: "24.45255",
    pagelng: "25.5236",
    category: property.category || property.property_type,
    country: property.country,
  }));

  // product schema code
  const luxuryProperties = properties.map((property) => ({
    url: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/property-detail/${property.slug}`,
    name: property?.name || "اسم العقار الافتراضي",
    numberOfBathroomsTotal: property.no_of_bathroom || 0,
    image: `${imageurl}/${property?.images?.[0]?.url || "default-image.jpg"}`,
    latitude: property.latitude ? property.latitude.toString() : "0",
    longitude: property.longitude ? property.longitude.toString() : "0",
    floorSize: property.size_sq_ft ?? 0,
    numberOfRooms: property.bedroom ? parseInt(property.bedroom, 10) : 0,
    addressRegion: property.city || undefined,
    addressLocality: property.address || property.community_area || undefined,
    price: property.price ?? 0,
    pageurl: schemaPageUrl,
    pagetitle: `${slug}`,
    category: property.category || "منزل",
    country: property.country,
    ratingValue: 4.5,
    reviewCount: 100,
    reviewRatingValue: 4.7,
    reviewAuthor: "دانا الرومي",
    description: property.description || "أفضل العقارات في دبي.",
  }));

  return (
    <>
      {properties.length > 0 && (
        <>
          <Itemlist properties={itemlist} />
          <Product properties={luxuryProperties} />
        </>
      )}
      {/* Properties */}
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

          {paginationMeta ? (
            <div className="pb-12 pt-4 md:pb-16">
              <Pagination
                currentPage={paginationMeta.current_page}
                lastPage={paginationMeta.last_page}
                basePath={basePath}
                navigationMode="document"
              />
            </div>
          ) : null}
        </>
      ) : (
        <div className="flex items-center justify-center">
          <h4>{t("explore_communities_district_detail.no_data_found")}</h4>
        </div>
      )}
    </>
  );
};

export default PropertyList;
