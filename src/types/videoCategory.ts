// src/types/videoCategory.ts

export interface IVideoCategory {
  id: number;
  video_category_name: string;
  slug: string;
  description: string | null;
  image: string;
  image_alt: string;
  video_count: number;
  country_id?: number | null;
  city_id?: number | null;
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
}

export interface IVideoCategoryResponse {
  data: IVideoCategory[];
  links: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    links: {
      url: string | null;
      label: string;
      active: boolean;
    }[];
    path: string;
    per_page: number;
    to: number;
    total: number;
  };
}
