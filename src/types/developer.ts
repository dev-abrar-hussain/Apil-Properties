import type { ISeoData } from "./common";

interface IEverythingAboutEmaar {
  about_primary_title: string;
  about_primary_description: string;
  about_secondary_title: string;
  about_secondary_description: string;
  about_image: string;
  about_img_alt: string | null;
}

interface IEmaarCommunities {
  community_title: string;
  community_description: string;
  community_image: string;
  community_img_alt: string | null;
}

interface IMoreAboutDetail {
  title: string;
  description: string;
}

interface IMoreAboutEmaar {
  more_about_title: string;
  more_about_detail_lists: IMoreAboutDetail[];
}

interface IEmaarCommercial {
  commercial_title: string;
  commercial_description: string;
  commercial_lists: ICommercialList[];
}

interface ICommercialList {
  title: string;
  description: string;
  list_name: string[];
}

export interface IDeveloper {
  id: number;
  slug: string;
  name: string;
  country?: {
    id?: number;
    name?: string;
    slug?: string;
  } | null;
  city?: {
    id?: number;
    name?: string;
    slug?: string;
  } | null;
  developer_logo: string | null;
  developer_logo_alt: string | null;
  developer_url: string | null;
  everything_about_emaar: IEverythingAboutEmaar | null;
  emaar_communities: IEmaarCommunities | null;
  more_about_emaar: IMoreAboutEmaar | null;
  emaar_commercial: IEmaarCommercial | null;
  seo_data: ISeoData | null;
}

export interface IDeveloperResponse {
  data: IDeveloper[];
}
