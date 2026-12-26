import {
  generateTransactionCategoryMetadata,
  renderTransactionCategoryPage,
} from "@/utils/transactionCategoryRoute";
import { getCityTransactionCategoryStaticParams } from "@/data/transactionCategoryPages";
import type { ListingSearchParams } from "@/utils/relatedListings";

export const dynamic = "force-dynamic";

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
    category: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export async function generateStaticParams() {
  return (await getCityTransactionCategoryStaticParams("resale")).map(
    ({ country, city, category }) => ({ country, city, category }),
  );
}

export function generateMetadata(props: RouteProps) {
  return generateTransactionCategoryMetadata({
    ...props,
    transactionType: "resale",
    enablePaginationSeo: true,
  });
}

export default function ResaleCityCategoryPage(props: RouteProps) {
  return renderTransactionCategoryPage({
    ...props,
    transactionType: "resale",
    enablePaginationSeo: true,
  });
}
