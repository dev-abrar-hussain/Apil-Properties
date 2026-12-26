import React from "react";
// import Image from "next/image";
import { Property } from "@/gpt-types/apiResponse";

interface PropertyCardProps {
  property: Property;
}
const ApilbaseUrl = process.env.NEXT_PUBLIC_DOMAIN_BASE_URL;

const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  return (
    <a
      href={`${ApilbaseUrl}/property-detail/${property.slug}`}
      target="_blank"
      rel="noopener noreferrer"
      className="border border-gray-300 rounded-md p-4 hover:shadow-lg transition-shadow bg-white flex flex-col"
    >
      {/* Image */}
      {/* {property.floor_plan_image ? (
        <div className="relative w-full h-48 mb-4 rounded-md overflow-hidden">
          <Image
            src={property.floor_plan_image}
            alt={property.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority={false}
          />
        </div>
      ) : (
        <div className="w-full h-48 mb-4 rounded-md bg-gray-200 flex items-center justify-center text-gray-400">
          No Image Available
        </div>
      )} */}

      {/* Property Info */}
      <h3 className="text-lg font-semibold text-black hover:underline mb-2">
        {property.name}
      </h3>
      <p className="text-gray-600 mb-1">
        Price:{" "}
        {property.ask_for_price
          ? "Price on request"
          : property.price
          ? `AED ${property.price.toLocaleString()}`
          : "N/A"}
      </p>
      <p className="text-gray-600">
        Location: {property.community_area} {/* <span dangerouslySetInnerHTML={{__html: property.address || "Not specified"}}/> */}
      </p>
    </a>
  );
};

export default PropertyCard;
