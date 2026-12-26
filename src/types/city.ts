import { IFaq, IKeyFeature, ISeoData } from "./common";

export interface ICityCategoryBedroom {
  id: number;
  city: {
    id: number;
    city_name: string;
    slug: string;
  };
  bedroom: {
    id: number;
    name: string;
    slug: string;
  };
  category: {
    id: number;
    name: string;
    slug: string;
  };
  bedroom_data: {
    bedroom_data_description: string;
    bedroom_data_image: string;
    bedroom_data_img_alt: string;
    bedroom_data_title: string;
  };
  feature_title: string;
  feature_description: string;
  key_features: IKeyFeature[];
  price_insight: {
    price_insight_title?: string;
    price_insight_description?: string;
    price_insight_image?: string;
    price_insight_img_alt?: string;
  };

  sale_apartment: {
    sale_apartment_title?: string;
    sale_apartment_description?: string;
    sale_apartment_image?: string;
    sale_apartment_img_alt?: string;
  };
  investment_potential: {
    investment_potential_title?: string;
    investment_potential_description?: string;
    investment_potential_image?: string;
    investment_potential_img_alt?: string;
  };

  faq: IFaq[];
  seo_data: ISeoData;
}
export interface ICityCategoryBedroomResponse {
  data: ICityCategoryBedroom[];
}

export interface ICountryCityItem {
  id: number;
  slug: string | null;
  country: {
    id: number;
    country_name: string | null;
    slug: string | null;
  } | null;
  name: string | null;
  image?: string | null;
  img_alt?: string | null;
  details?: string | null;
  explore_more_property?: {
    explore_more_property_image: string | null;
    explore_more_property_title?: string | null;
    explore_more_property_img_alt: string | null;
    explore_more_property_description?: string | null;
  } | null;
}

export interface ICountryCitiesResponse {
  data: ICountryCityItem[];
}
