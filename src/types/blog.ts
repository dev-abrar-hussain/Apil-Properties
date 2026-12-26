import type { IPaginationLinks, IPaginationMeta } from "@/types/common";
import type { ChartSectionApiData } from "@/components/charts";
import type { IProperty } from "@/types/property";

export interface IBlogProject {
  id?: number;
  slug?: string;
  project_name?: string;
  project_image?: string | null;
  project_img_alt?: string | null;
  top_card?: {
    starting_price?: string | number | null;
    handover?: string | null;
    payment_ratio?: string | null;
  };
  community_area?: {
    id?: number;
    name?: string;
  };
  developer?: {
    id?: number;
    name?: string;
  };
  categories?: Array<{
    id?: number;
    slug?: string;
    name?: string;
  }>;
}

export interface BlogPageData extends ChartSectionApiData {
  id?: number;
  main_title?: string;
  main_title_slug?: string;
  main_image?: string;
  main_img_alt?: string | null;
  main_highlight_text?: string;
  main_description?: string;
  publish_date?: string;
  modified_date?: string;
  author_name?: string;
  table_of_contents?: Array<{ list_name: string }>;
  other_page_content?: Array<{
    title?: string;
    description?: string;
    existing_image?: string;
    img_alt?: string | null;
    image_name?: string | null;
    bullet_lists?: string[];
  }>;
  seo_data?: {
    meta_title?: string;
    meta_description?: string;
    meta_keyword?: string;
    canonical_url?: string;
  };
  publish_blog_status?: null;
  created_at?: string;
  properties?: IProperty[];
  projects?: IBlogProject[];
  country?: {
    id?: number;
    name?: string | null;
    slug?: string | null;
  } | null;
  city?: {
    id?: number;
    name?: string | null;
    slug?: string | null;
  } | null;
  blog_category?: {
    id?: number;
    name?: string | null;
    slug?: string | null;
  } | null;
}

export interface IBlogResponse {
  data: BlogPageData[];
  links: IPaginationLinks;
  meta: IPaginationMeta;
}
