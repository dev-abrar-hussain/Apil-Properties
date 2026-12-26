import SchemaScript from "@/components/apil-ui/structured-data/SchemaScript";

export type DatasetSchemaProps = {
  name?: string;
  description?: string;
  url?: string;
  creatorName?: string;
  creatorUrl?: string;
  license?: string;
  keywords?: string[];
  distributionUrl?: string;
  dateModified?: string; // ISO date string
  spatialCoverageName?: string;
  totalItems?: number;
  sampleItem?: Record<string, any> | null;
};

/**
 * DatasetSchema
 * Renders a Dataset JSON-LD script for SEO (Schema.org) using the provided props.
 * This component is server-render friendly and safe to include inside a Next.js page/layout.
 *
 * Usage example:
 * <DatasetSchema
 *   name="Dubai Property Price Tracker"
 *   description="Latest data on Dubai property prices, average price per sq.ft., rental yields and trends."
 *   url="https://apilproperties.com/price-tracker"
 *   creatorName="APIL Properties"
 *   distributionUrl="https://apilproperties.com/pythonapis/dubai_land_department/search/transactions"
 *   dateModified="2025-10-18"
 *   totalItems={9510}
 * />
 */
export default function DatasetSchema(props: DatasetSchemaProps) {
  const {
    name = "Dubai Property Price Tracker",
    description = "Real-time dataset of Dubai property prices, rental yields and market trends.",
    url = typeof globalThis !== "undefined" && (globalThis as any).location ? (globalThis as any).location.href : "https://apilproperties.com/price-tracker",
    creatorName = "APIL Properties",
    creatorUrl = "https://apilproperties.com",
    // license = "https://creativecommons.org/licenses/by/4.0/",
    keywords = ["Dubai real estate prices", "property market trends", "rental yield Dubai"],
    distributionUrl = "https://apilproperties.com/pythonapis/dubai_land_department/search/transactions",
    dateModified = new Date().toISOString().split("T")[0],
    spatialCoverageName = "Dubai, UAE",
    totalItems = 0,
    sampleItem = null,
  } = props;

  const jsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name,
    description,
    url,
    creator: {
      "@type": "Organization",
      name: creatorName,
      url: creatorUrl,
    },
    // license,
    keywords,
    distribution: {
      "@type": "DataDownload",
      encodingFormat: "application/json",
      contentUrl: distributionUrl,
    },
    dateModified,
    spatialCoverage: {
      "@type": "Place",
      name: spatialCoverageName,
    },
  };

  if (typeof totalItems === "number" && totalItems > 0) {
    jsonLd['variableMeasured'] = [
      { "@type": "PropertyValue", "name": "avgPricePerSqft" },
      { "@type": "PropertyValue", "name": "rentalYield" },
      { "@type": "PropertyValue", "name": "yoyChange" }
    ];
    jsonLd['measurementTechnique'] = "Dubai Land Department / API";
    jsonLd['spatialCoverage'] = { "@type": "Place", name: spatialCoverageName };
    jsonLd['distribution']['contentSize'] = totalItems;
  }

  // Optionally attach a small example (avoid large data in JSON-LD)
  if (sampleItem) {
    jsonLd['exampleOfWork'] = {
      "@type": "CreativeWork",
      name: sampleItem.community || sampleItem.project_en || 'Sample record',
      about: sampleItem
    };
  }

  return (
    <SchemaScript schema={jsonLd} />
  );
}
