import type { Metadata } from "next";
import { getCommunityDetailStaticParams } from "@/data/ar/communityDetails";
import {
  generateCommunityTransactionMetadata,
  renderCommunityTransactionPage,
} from "@/utils/ar/communityPageRoutes";
import type { ListingSearchParams } from "@/utils/relatedListings";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
    community: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export function generateStaticParams() {
  return getCommunityDetailStaticParams();
}

export function generateMetadata(props: RouteProps): Promise<Metadata> {
  return generateCommunityTransactionMetadata(
    { ...props, enablePaginationSeo: true, locale: "ar" },
    "offplan",
  );
}

export default function CommunityOffPlanPage(props: RouteProps) {
  return renderCommunityTransactionPage(
    { ...props, enablePaginationSeo: true, locale: "ar" },
    "offplan",
  );
}
