import ItemListSchema from "@/components/ar_components/apil-ui/structured-data/ItemListSchema";
import { sanitizeSchemaText } from "@/utils/structured-data/schemaText";

interface Property {
  url: string;
  name: string;
  numberOfBathroomsTotal: number | string;
  image: string;
  numberOfRooms: number | string;
  price?: number | string;
  pageurl: string;
  pagetitle: string;
  category?: unknown;
  propertyType?: unknown;
  latitude?: string;
  longitude?: string;
  floorSize?: number;
  addressRegion?: string;
  addressLocality?: string;
  country?: unknown;
  pagelat?: string;
  pagelng?: string;
}

interface PropertyListSchemaProps {
  properties: Property[];
}

function getPropertySchemaType(property: Property) {
  const category = sanitizeSchemaText(
    `${property.category || ""} ${property.propertyType || ""}`,
  ).toLowerCase();

  if (/apartment|penthouse|شقة|شقق|بنتهاوس/i.test(category)) {
    return "Apartment";
  }

  if (/office|land|مكتب|مكاتب|أرض|ارض|أراضي|اراضي/i.test(category)) {
    return "Place";
  }

  return "House";
}

export default function PropertyListSchema({
  properties,
}: PropertyListSchemaProps) {
  if (!properties.length) return null;

  const pageUrl = properties[0]?.pageurl || "";

  return (
    <ItemListSchema
      id="legacy-property-item-list-schema-ar"
      schemaId={
        pageUrl ? `${pageUrl.replace(/#.*$/, "")}#propertylist` : undefined
      }
      name={properties[0]?.pagetitle || "Properties"}
      itemType="property"
      items={properties.map((property) => {
        const schemaType = getPropertySchemaType(property);

        return {
          name: property.name,
          url: property.url,
          itemId: `${property.url}#${schemaType.toLowerCase()}`,
          schemaType,
          image: property.image,
          numberOfBedrooms: property.numberOfRooms,
          numberOfBathroomsTotal: property.numberOfBathroomsTotal,
          price: property.price,
        };
      })}
    />
  );
}
