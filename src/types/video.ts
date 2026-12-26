// src/types/video.ts

import type { ChartSectionApiData } from "@/components/charts/types";

export interface IVideoSeoData {
  meta_title: string | null;
  meta_keyword: string | null;
  canonical_url: string | null;
  meta_description: string | null;
}

export interface ITitleDescription {
  title: string;
  description: string;
}

export interface IVideoFaq {
  id?: number | null;
  question: string | null;
  answer: string | null;
}

export interface IVideoTag {
  id: number;
  name?: string;
  video_category_name?: string;
  slug: string;
}

export interface IVideoLocationTag {
  id: number;
  name: string;
  slug: string;
}

export interface IVideo extends ChartSectionApiData {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  publish?: boolean;
  duration: string | null;
  thumbnail: string | null;
  thumbnail_alt: string | null;
  author_name?: string | null;
  upload_date: string; // e.g. "2025-12-03"
  navigation_link?: string | null;
  file_path?: string | null; // relative path to the mp4 file
  file_size?: number | null; // in bytes
  file_type?: string | null; // e.g. "video/mp4"
  seo_data?: IVideoSeoData | null;
  faq?: IVideoFaq[] | null;
  title_descriptions?: ITitleDescription[];
  video_category: IVideoTag | null;
  category: IVideoTag | null;
  community_area: IVideoTag | null;
  country?: IVideoLocationTag | null;
  city?: IVideoLocationTag | null;
  highlights?: (string | null)[];
}

export interface IVideoLinkItem {
  url: string | null;
  label: string;
  active: boolean;
}

export interface IVideoMeta {
  current_page: number;
  from: number;
  last_page: number;
  links: IVideoLinkItem[];
  path: string;
  per_page: number;
  to: number;
  total: number;
}

export interface IVideoLinks {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
}

export interface IVideoResponse {
  data: IVideo[];
  links: IVideoLinks;
  meta: IVideoMeta;
}

