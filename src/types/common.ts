export interface IFaq {
  id: number;
  question: string;
  answer: string;
}

export interface ISeoData {
  meta_title: string;
  meta_description: string;
  meta_keyword: string;
  canonical_url: string;
  permalink: string;
}

export interface ISeoMetaFaq {
  page_slug: string;
  title: string;
  description: string;
  keyword: string;
  canonical_url: string;
  faqs?: IFaq[];
}
export interface SeoMetaResponse {
  data: ISeoMetaFaq;
}

export interface IVideo {
  video_id: string;
  video_title: string;
  video_description: string;
  video_image: string;
  video_img_alt: string;
  video_uploade_date: string;
  video_duration: string;
}

export interface IKeyFeature {
  id: number;
  key_feature_name: string;
  image: string;
  image_alt: string;
}

export interface IBedroom {
  id: number;
  name: string;
  slug: string;
}

export interface ICategory {
  id: number;
  name: string;
  slug: string;
}

// for api response type
export interface IPaginationLinks {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
}
export interface IPaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  links: [
    {
      url: string | null;
      label: string;
      active: boolean;
    },
  ];
  path: string;
  per_page: number;
  to: number;
  total: number;
}
