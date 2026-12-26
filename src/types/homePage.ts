import type { ISeoData, IVideo } from "./common";

interface IEstateDetail {
  title: string;
  description: string;
  existing_image: string;
  img_alt: string;
  image_name: string;
}

interface IBestEstateServices {
  estate_title: string;
  estate_description: string;
  estate_experience: string;
  estate_award: string;
  estate_client: string;
  estate_detail_lists: IEstateDetail[];
}

interface IVirtualTour {
  virtual_title: string;
  virtual_description: string;
  virtual_image: string;
  virtual_img_alt: string;
}

interface ITrustedPartner {
  trusted_title: string;
  trusted_description: string;
}

interface IPropertyValue {
  value_title: string;
  value_description: string;
  value_image: string;
  value_img_alt: string;
}

interface IPremiumProperties {
  premium_title: string;
  premium_description: string;
}

interface IExploreCommunities {
  explore_title: string;
  explore_description: string;
}

export interface IHomePageData {
  id: number;
  premium_properties: IPremiumProperties;
  explore_communities: IExploreCommunities;
  virtual_tour: IVirtualTour;
  best_estate_services: IBestEstateServices;
  video: IVideo;
  trusted_partner: ITrustedPartner;
  property_value: IPropertyValue;
  seo_data: ISeoData;
}

export interface IHomePageResponse {
  data: IHomePageData[];
}
