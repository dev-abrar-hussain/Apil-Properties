export interface ICountryPageSeoData {
  meta_title: string | null;
  meta_keyword: string | null;
  meta_description: string | null;
  canonical_url: string | null;
}

export interface ICountryPageFaq {
  id: number;
  question: string | null;
  answer: string | null;
}

export interface ICountryPageApiData {
  id: number;
  country_name: string | null;
  slug: string | null;
  image?: string | null;
  image_alt?: string | null;
  content:
    | string
    | {
        title?: string | null;
        description?: string | null;
        content?: string | null;
      }
    | null;
  seo_data: ICountryPageSeoData | null;
  faqs: ICountryPageFaq[] | null;
}

export interface ICountryPageApiResponse {
  data: ICountryPageApiData[];
  links?: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta?: {
    current_page: number;
    from: number | null;
    last_page: number;
    links: {
      url: string | null;
      label: string;
      page?: number | null;
      active: boolean;
    }[];
    path: string;
    per_page: number;
    to: number | null;
    total: number;
  };
}
