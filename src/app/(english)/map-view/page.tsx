import MapData from "./MapData";
import type { Metadata } from "next";
import {
  BreadcrumbListSchema,
  WebPageSchema,
} from "@/components/apil-ui/structured-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Dubai Property Map View | Find Properties by Location",
    description:
      "Search Dubai properties by map view for precise location-based results. Easily explore homes, apartments, and investment options across Dubai's top neighborhoods.",
    keywords:
      "Dubai Property Map View, Dubai Property Map, Dubai Property Map View by Location, Dubai Property Map View by Neighborhood, Dubai Property Map View by Price, Dubai Property Map View by Type, Dubai Property Map View by Size, Dubai Property Map View by Status, Dubai Property Map View by Category, Dubai Property Map View by Type",
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/map-view`,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/map-view`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/map-view`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/map-view`,
      },
    },
  };
}

export default function MapView() {
  return (
    <>
      <WebPageSchema
        id="property-map-page-schema"
        schemaId="https://www.apilproperties.com/map#webpage"
        url="https://www.apilproperties.com/map"
        name="Property Map Search"
        description="Explore properties across Dubai and the UAE using APIL Properties interactive property map."
        inLanguage="en-AE"
        isPartOf={{ "@id": "https://www.apilproperties.com/#website" }}
        breadcrumb={{ "@id": "https://www.apilproperties.com/map#breadcrumb" }}
        publisher={{ "@id": "https://www.apilproperties.com/#organization" }}
      />
      <BreadcrumbListSchema
        id="property-map-breadcrumb-schema"
        schemaId="https://www.apilproperties.com/map#breadcrumb"
        items={[
          { name: "Home", url: "https://www.apilproperties.com/" },
          { name: "Property Map", url: "https://www.apilproperties.com/map" },
        ]}
      />
      <MapData />
    </>
  );
}
