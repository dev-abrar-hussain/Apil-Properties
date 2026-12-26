import {
  generateTransactionCategoryMetadata,
  renderTransactionCategoryPage,
} from "@/utils/transactionCategoryRoute";
import { getCountryTransactionCategoryStaticParams } from "@/data/transactionCategoryPages";
import type { ListingSearchParams } from "@/utils/relatedListings";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    category: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export async function generateStaticParams() {
  return (await getCountryTransactionCategoryStaticParams("offplan")).map(
    ({ country, category }) => ({ country, category }),
  );
}

export function generateMetadata(props: RouteProps) {
  return generateTransactionCategoryMetadata({
    ...props,
    transactionType: "offplan",
    enablePaginationSeo: true,
  });
}

export default function OffPlanCountryCategoryPage(props: RouteProps) {
  return renderTransactionCategoryPage({
    ...props,
    transactionType: "offplan",
    enablePaginationSeo: true,
  });
}
