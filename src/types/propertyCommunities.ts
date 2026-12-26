export interface PropertyCommunityItem {
  id: number;
  name: string;
  slug: string;
  property_count?: number;
}

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  property_count?: number;
}

export interface UsefulLinkItem {
  id: number;
  name?: string;
  slug?: string;
  property_count?: number;
  label?: string;
  type?: string;
}

export interface RecommendedSearchItem {
  bedroom_id: number;
  bedroom: string;
  bedroom_slug?: string;
  category?: string;
  category_slug?: string;
  label: string;
  property_count?: number;
}

export interface RecommendedLocationItem extends PropertyCommunityItem {
  label?: string;
}

export interface ListingNavigationApiResponse {
  locations?: PropertyCommunityItem[];
  communities?: PropertyCommunityItem[];
  categories?: CategoryItem[];
  useful_links?: UsefulLinkItem[];
  developers?: PropertyCommunityItem[];
  recommended_searches?: (RecommendedSearchItem | RecommendedLocationItem)[];
}

// Backward compatibility type alias
export type PropertyCommunitiesApiResponse = ListingNavigationApiResponse;

export interface PropertyCommunitiesContext {
  countrySlug?: string;
  citySlug?: string;
  communitySlug?: string;
  developerSlug?: string;
  transactionType?: string; // "sale" | "resale" | "offplan"
  categorySlug?: string;
  bedroomSlug?: string;
  locationName?: string;
  categoryName?: string;
  isCommunityPage?: boolean;
}
