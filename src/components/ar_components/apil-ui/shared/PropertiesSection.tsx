import PropertyCard from "@/components/ar_components/PropertyCard";
import type { IProperty } from "@/types/property";
import { formatPropertiesSectionTitle } from "@/utils/propertiesSectionTitle";
import Pagination from "./Pagination";
import SectionHeader from "./SectionHeader";
import SortablePropertyGrid from "@/components/apil-ui/shared/SortablePropertyGrid";

interface PropertiesSectionProps {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  toolbarLabel?: string;
  properties: IProperty[];
  pagination?: {
    currentPage: number;
    lastPage: number;
    basePath: string;
    queryParams?: Record<string, string | number | undefined>;
  };
}

export default function PropertiesSection({
  title,
  actionLabel,
  actionHref,
  toolbarLabel,
  properties,
  pagination,
}: PropertiesSectionProps) {
  if (!properties.length) return null;
  const sectionTitle = formatPropertiesSectionTitle(title, "ar");

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      {toolbarLabel ? (
        <div className="mb-5 flex flex-col gap-3 md:mb-6 md:flex-row md:items-center md:justify-between">
          <SectionHeader title={sectionTitle} />
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#DFDFDF] bg-white px-4 text-sm font-semibold text-secondary shadow-sm transition hover:border-primary hover:text-primary"
          >
            {toolbarLabel}
          </button>
        </div>
      ) : (
        <SectionHeader
          title={sectionTitle}
          actionLabel={actionLabel}
          actionHref={actionHref}
        />
      )}

      <SortablePropertyGrid
        locale="ar"
        serverSort={
          pagination
            ? {
                basePath: pagination.basePath,
                queryParams: pagination.queryParams,
              }
            : undefined
        }
        items={properties.map((property, index) => ({
          key: String(property.slug || property.id || index),
          price: property.price,
          addedOn: property.added_on_date,
          id: property.id,
          node: <PropertyCard property={property} />,
        }))}
      />

      {pagination ? (
        <Pagination
          currentPage={pagination.currentPage}
          lastPage={pagination.lastPage}
          basePath={pagination.basePath}
          queryParams={pagination.queryParams}
          navigationMode="document"
        />
      ) : null}
    </section>
  );
}
