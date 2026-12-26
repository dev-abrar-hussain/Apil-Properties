import {
  generateCityTransactionMetadata,
  renderCityTransactionPage,
} from "@/utils/ar/transactionPageRoute";
import { getCityTransactionStaticParams } from "@/data/ar/transactionPages";
import type { ListingSearchParams } from "@/utils/relatedListings";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export async function generateStaticParams() {
  return (await getCityTransactionStaticParams("offplan")).map(({ country, city }) => ({
    country,
    city,
  }));
}

export function generateMetadata(props: RouteProps) {
  return generateCityTransactionMetadata({
    ...props,
    transactionType: "offplan",
    enablePaginationSeo: true,
    locale: "ar",
  });
}

export default function CityOffPlanPage(props: RouteProps) {
  return renderCityTransactionPage({
    ...props,
    transactionType: "offplan",
    enablePaginationSeo: true,
    locale: "ar",
  });
}
