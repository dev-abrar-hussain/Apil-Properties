import SchemaScript from "./SchemaScript";

export interface BreadcrumbListItem {
  name: string;
  url: string;
}

export interface BreadcrumbListSchemaProps {
  items: BreadcrumbListItem[];
  schemaId?: string;
  id?: string;
}

export default function BreadcrumbListSchema({
  items,
  schemaId,
  id,
}: BreadcrumbListSchemaProps) {
  const validItems = items.filter((item) => item.name && item.url);

  if (!validItems.length) return null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": schemaId,
    itemListElement: validItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return <SchemaScript id={id} schema={schema} />;
}
