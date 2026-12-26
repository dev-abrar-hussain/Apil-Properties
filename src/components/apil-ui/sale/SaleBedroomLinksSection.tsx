import Link from "next/link";
import { ArrowUpRight, BedDouble } from "lucide-react";
import {
  fetchCommonListingBedrooms,
  type CommonListingPageContext,
} from "@/utils/commonListingContent";
import { decodeHtmlEntities } from "@/utils/htmlEntities";
import {
  buildPropertyPaginationSchemaId,
  formatItemListItems,
  getPropertyPaginationSchemaState,
  pluralizePropertyTypeSchemaName,
} from "@/utils/structured-data";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import SectionHeader from "../shared/SectionHeader";
import { ItemListSchema } from "../structured-data";

interface SaleBedroomLinksSectionProps {
  parentRoute: string;
  categoryName: string;
  locationName: string;
  heroTitle: string;
  context: CommonListingPageContext;
  paginationSeo?: PropertyPaginationSeoState;
}

export default async function SaleBedroomLinksSection({
  parentRoute,
  categoryName,
  locationName,
  heroTitle,
  context,
  paginationSeo,
}: SaleBedroomLinksSectionProps) {
  const bedroomItems = await fetchCommonListingBedrooms({ context });

  if (!bedroomItems.length) {
    return null;
  }

  const cleanCategoryName = decodeHtmlEntities(categoryName);
  const cleanLocationName = decodeHtmlEntities(locationName);
  const cleanParentRoute = parentRoute.replace(/\/+$/, "");
  const sectionTitle = `${decodeHtmlEntities(heroTitle)} By Bedroom`;
  const schemaDescription = `Browse ${cleanCategoryName.toLowerCase()} for sale in ${cleanLocationName} by number of bedrooms.`;
  const schemaItems = formatItemListItems(
    bedroomItems.map((bedroom) => {
      const bedroomLabel =
        bedroom.name.toLowerCase() === "studio"
          ? bedroom.name
          : `${bedroom.name} Bedroom`;

      return {
        name: pluralizePropertyTypeSchemaName(
          `${bedroomLabel} ${cleanCategoryName} for Sale in ${cleanLocationName}`,
        ),
        url: `${cleanParentRoute}/${bedroom.slug}`,
      };
    }),
  );
  const paginationSchema = getPropertyPaginationSchemaState({
    route: cleanParentRoute,
    paginationSeo,
  });
  const pageUrl = paginationSchema.pageUrl;
  const schemaKey = cleanParentRoute
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .toLowerCase();

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <ItemListSchema
        id={`${schemaKey}-bedroom-list-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "bedroomlist")}
        name={pluralizePropertyTypeSchemaName(sectionTitle)}
        description={schemaDescription}
        url={pageUrl}
        items={schemaItems}
        itemShape="flat"
      />

      <SectionHeader
        eyebrow="Browse by Bedroom"
        title={sectionTitle}
        description={`Explore every available bedroom option and quickly find the right ${cleanCategoryName.toLowerCase()} in ${cleanLocationName}.`}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {bedroomItems.map((bedroom) => {
          const bedroomLabel =
            bedroom.name.toLowerCase() === "studio"
              ? bedroom.name
              : `${bedroom.name} Bedroom`;

          return (
            <Link
              key={bedroom.id}
              href={`${cleanParentRoute}/${bedroom.slug}`}
              className="group flex min-h-[88px] items-center gap-3 rounded-[14px] border border-[#DFDFDF] bg-white px-4 py-3.5 shadow-[0px_6px_10px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_10px_24px_#0000001A]"
              aria-label={`${bedroomLabel} ${cleanCategoryName} in ${cleanLocationName}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#F5F7FB] text-secondary transition group-hover:bg-primary/10 group-hover:text-primary">
                <BedDouble aria-hidden="true" className="h-5 w-5" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold leading-5 text-[#1B1B1B] transition group-hover:text-primary">
                  {bedroomLabel} &nbsp;
                </span>
                <span className="mt-0.5 block truncate text-xs font-medium text-[#717784]">
                  {cleanCategoryName} in {cleanLocationName}
                </span>
              </span>

              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#9AA0AA] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
