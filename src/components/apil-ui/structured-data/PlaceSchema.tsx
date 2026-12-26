import SchemaScript from "./SchemaScript";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";

export interface PlaceSchemaAddress {
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  addressCountry?: string;
}

export interface PlaceSchemaGeo {
  latitude?: number | string;
  longitude?: number | string;
}

export interface PlaceSchemaProps {
  name: string;
  description: string;
  url: string;
  schemaId?: string;
  image?: string | string[];
  address?: string | PlaceSchemaAddress;
  geo?: PlaceSchemaGeo;
  id?: string;
}

function buildAddress(address?: string | PlaceSchemaAddress) {
  if (!address) return undefined;

  if (typeof address === "string") {
    return {
      "@type": "PostalAddress",
      streetAddress: address,
    };
  }

  return {
    "@type": "PostalAddress",
    ...address,
  };
}

function buildGeo(geo?: PlaceSchemaGeo) {
  if (!geo?.latitude || !geo?.longitude) return undefined;

  return {
    "@type": "GeoCoordinates",
    latitude: geo.latitude,
    longitude: geo.longitude,
  };
}

export default function PlaceSchema({
  name,
  description,
  url,
  schemaId,
  image,
  address,
  geo,
  id,
}: PlaceSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": schemaId || `${url}#place`,
    name,
    description: safeSchemaFirstSentence(description) || undefined,
    url,
    image,
    address: buildAddress(address),
    geo: buildGeo(geo),
  };

  return <SchemaScript id={id} schema={schema} />;
}
