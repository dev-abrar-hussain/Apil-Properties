import {
  generateTransactionCategoryMetadata,
  renderTransactionCategoryPage,
} from "@/utils/ar/transactionCategoryRoute";
import { getCountryTransactionCategoryStaticParams } from "@/data/ar/transactionCategoryPages";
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
    locale: "ar",
  });
}

export default function OffPlanCountryCategoryPage(props: RouteProps) {
  return renderTransactionCategoryPage({
    ...props,
    transactionType: "offplan",
    enablePaginationSeo: true,
    locale: "ar",
    useArabicTemplate: true,
  });
}
