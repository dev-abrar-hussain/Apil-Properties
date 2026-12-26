import {
  generateTransactionCategoryMetadata,
  renderTransactionCategoryPage,
} from "@/utils/ar/transactionCategoryRoute";
import type { ListingSearchParams } from "@/utils/relatedListings";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
    community: string;
    category: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export function generateMetadata(props: RouteProps) {
  return generateTransactionCategoryMetadata({
    ...props,
    transactionType: "offplan",
    enablePaginationSeo: true,
    locale: "ar",
  });
}

export default function CommunityOffPlanCategoryPage(props: RouteProps) {
  return renderTransactionCategoryPage({
    ...props,
    transactionType: "offplan",
    enablePaginationSeo: true,
    locale: "ar",
  });
}
