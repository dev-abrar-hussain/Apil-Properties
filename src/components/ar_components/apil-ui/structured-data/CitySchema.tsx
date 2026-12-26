import SchemaScript from "./SchemaScript";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";

export interface CitySchemaGeo {
  latitude?: number | string;
  longitude?: number | string;
}

export interface CitySchemaProps {
  name: string;
  description?: string;
  url: string;
  country: string;
  image?: string | string[];
  geo?: CitySchemaGeo;
  id?: string;
}

function buildGeo(geo?: CitySchemaGeo) {
  if (!geo?.latitude || !geo?.longitude) return undefined;

  return {
    "@type": "GeoCoordinates",
    latitude: geo.latitude,
    longitude: geo.longitude,
  };
}

export default function CitySchema({
  name,
  description,
  url,
  country,
  image,
  geo,
  id,
}: CitySchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "City",
    "@id": `${url}#city`,
    name,
    description: safeSchemaFirstSentence(description) || undefined,
    url,
    image,
    containedInPlace: {
      "@type": "Country",
      name: country,
    },
    geo: buildGeo(geo),
  };

  return <SchemaScript id={id} schema={schema} />;
}
