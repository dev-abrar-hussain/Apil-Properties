import type { Metadata } from "next";
import { getCommunityDetailStaticParams } from "@/data/communityDetails";
import {
  generateCommunitySaleMetadata,
  renderCommunitySalePage,
} from "@/utils/communityPageRoutes";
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
  return generateCommunitySaleMetadata({
    ...props,
    enablePaginationSeo: true,
  });
}

export default function CommunitySalePage(props: RouteProps) {
  return renderCommunitySalePage({
    ...props,
    enablePaginationSeo: true,
  });
}
