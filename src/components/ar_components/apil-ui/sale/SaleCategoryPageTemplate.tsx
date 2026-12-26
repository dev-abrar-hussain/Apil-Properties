import type { SaleCategoryPageData } from "@/data/ar/saleCategoryPages";
import type { IProperty } from "@/types/property";
import CategoryPageTemplate from "../templates/CategoryPageTemplate";
import SaleBedroomLinksSection from "./SaleBedroomLinksSection";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface SaleCategoryPageTemplateProps {
  page: SaleCategoryPageData;
  baseUrl?: string;
  properties?: IProperty[];
  projects?: any[];
  propertyPagination?: {
    currentPage: number;
    lastPage: number;
    basePath: string;
  };
  showBedroomLinks?: boolean;
  showProjects?: boolean;
  templateKeySuffix?: string;
  bedroomSlug?: string;
  paginationSeo?: PropertyPaginationSeoState;
}

export default function SaleCategoryPageTemplate({
  page,
  baseUrl,
  properties = [],
  projects = [],
  propertyPagination,
  showBedroomLinks = false,
  showProjects = true,
  templateKeySuffix,
  bedroomSlug,
  paginationSeo,
}: SaleCategoryPageTemplateProps) {
  const templateKey = `${page.countrySlug}-${page.citySlug || "country"}-${page.communitySlug || "location"}-${page.categorySlug}-sale${templateKeySuffix ? `-${templateKeySuffix}` : ""}`;

  return (
    <CategoryPageTemplate
      page={{
        ...page,
        transactionType: "sale",
        templateKey,
      }}
      baseUrl={baseUrl}
      properties={properties}
      projects={projects}
      propertyPagination={propertyPagination}
      paginationSeo={paginationSeo}
      showProjects={showProjects}
      bedroomSlug={bedroomSlug}
      afterBreadcrumbs={
        showBedroomLinks ? (
          <SaleBedroomLinksSection
            parentRoute={page.route}
            categoryName={page.category.pluralName}
            locationName={page.shortLocationName}
            heroTitle={page.hero.title}
            paginationSeo={paginationSeo}
            context={{
              countrySlug: page.countrySlug,
              citySlug: page.citySlug,
              communitySlug: page.communitySlug,
              transactionType: "sale",
              categorySlug: page.categorySlug,
              locale: "ar",
            }}
          />
        ) : undefined
      }
    />
  );
}
