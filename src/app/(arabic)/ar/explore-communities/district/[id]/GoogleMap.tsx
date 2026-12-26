"use client";
import {
  GoogleMap,
  LoadScript,
  Marker,
  InfoWindow,
} from "@react-google-maps/api";
import { useState } from "react";
import ImageComponent from "@/ar_components/ui/ImageComponent";
import Image from "next/image";

const containerStyle = {
  width: "100%",
  height: "80vh",
  borderRadius: "20px",
  position: "relative" as const,
};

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

interface GoogleMapProps {
  properties: Property[];
  lat: string;
  lng: string;
}

const GoogleMapComponent: React.FC<GoogleMapProps> = ({
  properties,
  lat,
  lng,
}) => {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null,
  );
  const [mapType] = useState("roadmap");

  const center = {
    lat: parseFloat(lat) || 25.05682109215102,
    lng: parseFloat(lng) || 55.208077882304906,
  };

  const getStatusMarkerIcon = (status: string) => {
    switch (status) {
      case "Announcing - Soon":
        return "/assets/images/green.png";
      case "Offplan":
        return "/assets/images/yellow.png";
      case "Ready":
        return "/assets/images/blue.png";
      default:
        return "/assets/images/pink.png";
    }
  };

  const getMarkerColor = (propertyType: string) => {
    if (propertyType === "Rent") {
      return "/assets/images/orange.png";
    }
    return "/assets/images/pink.png";
  };

  return (
    <LoadScript
      googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}
      loadingElement={
        <div className="flex h-[80vh] w-full items-center justify-center rounded-[20px] bg-gray-50">
          <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-t-2 border-primary" />
        </div>
      }
    >
      <div>
        {/* Left filter icons */}
        <div className="absolute top-[145px] md:top-[120px] left-1/2 z-10 flex flex-row transform -translate-x-1/2 bg-white shadow-2xl rounded-lg gap-3 md:gap-5 p-2 md:p-4">
          <button className="bg-[#F2FBFF] border-none  p-[6px] flex flex-wrap gap-2 justify-center md:justify-normal items-center rounded-md md:rounded-full">
            <Image
              src="/assets/images/green.png"
              alt="Announced"
              width={24}
              height={24}
            />
            <span className="text-xs">قريبا</span>
          </button>
          <button className="bg-[#F2FBFF] border-none  p-[6px] flex flex-wrap gap-2 justify-center md:justify-normal items-center rounded-md md:rounded-full">
            <Image
              src="/assets/images/yellow.png"
              alt="Presale"
              width={24}
              height={24}
            />
            <span className="text-xs">على الخارطة</span>
          </button>
          <button className="bg-[#F2FBFF] border-none  p-[6px] flex flex-wrap gap-2 justify-center md:justify-normal items-center rounded-md md:rounded-full">
            <Image
              src="/assets/images/blue.png"
              alt="Ready"
              width={24}
              height={24}
            />
            <span className="text-xs">جاهز</span>
          </button>
          <button className="bg-[#F2FBFF] border-none  p-[6px] flex flex-wrap gap-2 justify-center md:justify-normal items-center rounded-md md:rounded-full">
            <Image
              src="/assets/images/pink.png"
              alt="Announced Soon"
              width={24}
              height={24}
            />
            <span className="text-xs">إيجار</span>
          </button>
        </div>

        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={15}
          mapTypeId={mapType}
        >
          {properties.map((property) => (
            <Marker
              key={property.id}
              position={{
                lat: parseFloat(property.latitude),
                lng: parseFloat(property.longitude),
              }}
              icon={{
                url:
                  property.property_type === "Rent"
                    ? getMarkerColor(property.property_type)
                    : getStatusMarkerIcon(property.status),
              }}
              onClick={() => setSelectedProperty(property)}
            />
          ))}

          {selectedProperty && (
            <InfoWindow
              position={{
                lat: parseFloat(selectedProperty.latitude),
                lng: parseFloat(selectedProperty.longitude),
              }}
              onCloseClick={() => setSelectedProperty(null)}
            >
              <div className="bg-white flex flex-wrap rounded-none gap-3">
                <ImageComponent
                  src={selectedProperty.images[0]?.url}
                  width={100}
                  height={100}
                  alt={"default image"}
                  className="rounded-lg bg-cover"
                />
                <div>
                  <a
                    href={`/ar/property-detail/${selectedProperty.slug}`}
                    className="text-sm font-semibold text-black border-none active:border-none active:outline-none"
                  >
                    {selectedProperty.name}
                  </a>
                  <p>{selectedProperty.category}</p>
                  <p className="text-sm font-semibold text-black pt-1">
                    Price: {selectedProperty.price}
                  </p>
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>
    </LoadScript>
  );
};

export default GoogleMapComponent;
