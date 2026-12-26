import type { TransactionCategoryPageData } from "@/data/ar/transactionCategoryPages";
import type { IProperty } from "@/types/property";
import CategoryPageTemplate from "../templates/CategoryPageTemplate";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface TransactionCategoryPageTemplateProps {
  page: TransactionCategoryPageData;
  baseUrl?: string;
  properties?: IProperty[];
  projects?: any[];
  propertyPagination?: {
    currentPage: number;
    lastPage: number;
    basePath: string;
  };
  paginationSeo?: PropertyPaginationSeoState;
}

export default function TransactionCategoryPageTemplate({
  page,
  baseUrl,
  properties = [],
  projects = [],
  propertyPagination,
  paginationSeo,
}: TransactionCategoryPageTemplateProps) {
  return (
    <CategoryPageTemplate
      page={page}
      baseUrl={baseUrl}
      properties={properties}
      projects={projects}
      propertyPagination={propertyPagination}
      paginationSeo={paginationSeo}
    />
  );
}
