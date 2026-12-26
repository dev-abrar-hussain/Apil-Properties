import {
  generateCommunitySaleCategoryMetadata,
  renderCommunitySaleCategoryPage,
} from "@/utils/communitySaleCategoryRoute";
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
  return generateCommunitySaleCategoryMetadata({
    ...props,
    enablePaginationSeo: true,
  });
}

export default function CommunitySaleCategoryPage(props: RouteProps) {
  return renderCommunitySaleCategoryPage({
    ...props,
    enablePaginationSeo: true,
  });
}
