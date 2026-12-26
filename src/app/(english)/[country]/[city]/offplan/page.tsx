import {
  generateCityTransactionMetadata,
  renderCityTransactionPage,
} from "@/utils/transactionPageRoute";
import { getCityTransactionStaticParams } from "@/data/transactionPages";
import type { ListingSearchParams } from "@/utils/relatedListings";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export function generateStaticParams() {
  return getCityTransactionStaticParams("offplan").map(({ country, city }) => ({
    country,
    city,
  }));
}

export function generateMetadata(props: RouteProps) {
  return generateCityTransactionMetadata({
    ...props,
    transactionType: "offplan",
    enablePaginationSeo: true,
  });
}

export default function CityOffPlanPage(props: RouteProps) {
  return renderCityTransactionPage({
    ...props,
    transactionType: "offplan",
    enablePaginationSeo: true,
  });
}
