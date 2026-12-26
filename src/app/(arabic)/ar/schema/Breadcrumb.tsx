import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";
interface BreadcrumbItem {
  position: number;
  id: string;
  name: string;
}

interface BreadcrumbSchemaProps {
  items: BreadcrumbItem[];
  id?: string;
}

const BreadcrumbSchema: React.FC<BreadcrumbSchemaProps> = ({
  items,
  id = "breadcrumb-schema",
}) => {
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item) => ({
      "@type": "ListItem",
      position: item.position,
      item: {
        "@id": item.id,
        name: item.name,
      },
    })),
  };

  return <SchemaScript id={id} schema={schemaMarkup} />;
};

export default BreadcrumbSchema;
