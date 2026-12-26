import Link from "next/link";
import { ArrowUpLeft, BedDouble } from "lucide-react";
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

function formatBedroomLabel(name: string) {
  const cleanName = decodeHtmlEntities(name).trim();
  const normalizedName = cleanName.toLowerCase();

  if (normalizedName === "studio" || cleanName.includes("استوديو")) {
    return "استوديو";
  }

  const numericMatch = cleanName.match(/^(\d+)\+?(?:\s+bedrooms?)?$/i);

  if (numericMatch) {
    const bedroomCount = Number(numericMatch[1]);
    const suffix = cleanName.includes("+") ? "+" : "";

    if (bedroomCount === 1 && !suffix) return "غرفة نوم واحدة";
    if (bedroomCount === 2 && !suffix) return "غرفتا نوم";

    return `${bedroomCount}${suffix} غرف نوم`;
  }

  return cleanName;
}

export default async function SaleBedroomLinksSection({
  parentRoute,
  categoryName,
  locationName,
  heroTitle,
  context,
  paginationSeo,
}: SaleBedroomLinksSectionProps) {
  const bedroomItems = await fetchCommonListingBedrooms({
    context: { ...context, locale: "ar" },
  });

  if (!bedroomItems.length) {
    return null;
  }

  const cleanCategoryName = decodeHtmlEntities(categoryName).trim();
  const cleanLocationName = decodeHtmlEntities(locationName);
  const cleanParentRoute = parentRoute.replace(/\/+$/, "");
  const sectionTitle = `${decodeHtmlEntities(heroTitle)} حسب عدد غرف النوم`;
  const schemaDescription = `تصفح ${cleanCategoryName} للبيع في ${cleanLocationName} حسب عدد غرف النوم.`;
  const schemaItems = formatItemListItems(
    bedroomItems.map((bedroom) => {
      const bedroomLabel = formatBedroomLabel(bedroom.name);

      return {
        name: pluralizePropertyTypeSchemaName(
          `${cleanCategoryName} ${bedroomLabel} للبيع في ${cleanLocationName}`,
          "ar",
        ),
        url: `${cleanParentRoute}/${bedroom.slug}`,
      };
    }),
  );
  const paginationSchema = getPropertyPaginationSchemaState({
    route: cleanParentRoute,
    paginationSeo,
    locale: "ar",
  });
  const pageUrl = paginationSchema.pageUrl;
  const schemaKey = cleanParentRoute
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .toLowerCase();

  return (
    <section className="custom-container px-4 py-7 md:py-10" dir="rtl">
      <ItemListSchema
        id={`${schemaKey}-bedroom-list-schema`}
        schemaId={buildPropertyPaginationSchemaId(pageUrl, "bedroomlist")}
        name={pluralizePropertyTypeSchemaName(sectionTitle, "ar")}
        description={schemaDescription}
        url={pageUrl}
        items={schemaItems}
        itemShape="flat"
      />

      <SectionHeader
        eyebrow="تصفح حسب عدد غرف النوم"
        title={sectionTitle}
        description={`استكشف جميع خيارات غرف النوم المتاحة واعثر بسرعة على ${cleanCategoryName} المناسبة في ${cleanLocationName}.`}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {bedroomItems.map((bedroom) => {
          const bedroomLabel = formatBedroomLabel(bedroom.name);

          return (
            <Link
              key={bedroom.id}
              href={`${cleanParentRoute}/${bedroom.slug}`}
              className="group flex min-h-[88px] items-center gap-3 rounded-[14px] border border-[#DFDFDF] bg-white px-4 py-3.5 shadow-[0px_6px_10px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_10px_24px_#0000001A]"
              aria-label={`${cleanCategoryName} ${bedroomLabel} في ${cleanLocationName}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#F5F7FB] text-secondary transition group-hover:bg-primary/10 group-hover:text-primary">
                <BedDouble aria-hidden="true" className="h-5 w-5" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold leading-5 text-[#1B1B1B] transition group-hover:text-primary">
                  {bedroomLabel}
                </span>
                <span className="mt-0.5 block truncate text-xs font-medium text-[#717784]">
                  {cleanCategoryName} في {cleanLocationName}
                </span>
              </span>

              <ArrowUpLeft
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#9AA0AA] transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
