export interface ICountryServiceListingItem {
  id: number;
  name?: string | null;
  slug?: string | null;
  detail?: string | null;
  service: {
    id: number;
    name: string | null;
    slug: string | null;
  } | null;
  country: {
    id: number;
    name?: string | null;
    country_name: string | null;
    slug: string | null;
  } | null;
  city?: {
    id: number;
    name: string | null;
    slug: string | null;
  } | null;
  content: {
    title: string | null;
    description: string | null;
    content: string | null;
  } | null;
  property_banner_detail?: {
    banner_title?: string | null;
    banner_description?: string | null;
  } | null;
  seo_data?: {
    meta_title: string | null;
    meta_keyword: string | null;
    meta_description: string | null;
    canonical_url: string | null;
  } | null;
  faqs?: {
    id: number;
    question: string | null;
    answer: string | null;
  }[] | null;
}

export interface ICountryServiceListingResponse {
  data: ICountryServiceListingItem[];
}

export interface CountryServicePreviewItem {
  id: number;
  title: string;
  slug: string;
  href: string;
  description?: string;
  eyebrow?: string;
}
