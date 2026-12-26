import { IAgent } from "@/types/agent";
import type { SchemaCountryInput } from "@/utils/structured-data/schemaCountry";
import type { IPropertyPurpose } from "@/utils/propertyPurpose";
interface IFeatureAndAmenities {
  IndoorFacility: string[];
  OutdoorFacility: string[];
  LotOtherFacility: string[];
}

interface IPaymentPlan {
  percentage: number;
  heading: string;
  sub_heading: string;
}

interface IImage {
  alt: string;
  url: string;
}
export interface IProperty {
  id: number;
  slug: string;
  name: string;
  project_name?: string | null;
  project_slug?: string | null;
  description?: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
  permit_number?: string | null;
  added_on_date?: string;
  price?: number;
  size_sq_ft?: number | null;
  no_of_parking?: number;
  no_of_bathroom?: number | null;
  ["360_view"]?: string | null;
  permit_qr?: string | null;
  status?: string;
  images?: IImage[];
  meta_title?: string | null;
  meta_description?: string | null;
  permalink?: string;
  floor_plan_image?: string | null;
  floor_plan_description?: string;
  video_id?: string | null;
  virtual_tour_url?: string | null;
  brochure?: string | null;
  agent?: IAgent;
  bedroom?: string | null;
  category?: string;
  country?: SchemaCountryInput;
  city?: string | null;
  district?: string;
  community_area?: string;
  community_area_id?: number | null;
  sub_community?: string | null;
  developer?: string;
  property_type?: string;
  property_purpose?: IPropertyPurpose | null;
  property_purpose_id?: number | string | null;
  highlights?: string[];
  feature_and_amenities?: IFeatureAndAmenities[];
  payment_plans?: IPaymentPlan[];
}

interface IMeta {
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
}
interface Ilinks {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
}

export interface IPropertyResponse {
  data: IProperty[];
  links: Ilinks;
  meta: IMeta;
}

export interface ITestimonial {
  id: number;
  title: string;
  rating: string;
  description: string;
  name: string;
  designation: string;
  photo: string;
  photo_alt: string;
  status: string | null;
}

export interface ITestimonialsResponse {
  data: ITestimonial[];
}

export interface IAgentResponse {
  data: IAgent[];
}
export interface IPropertyType {
  id: number;
  name: string;
}
interface IPropertyStatus {
  id: number;
  name: string;
}
export interface IPropertyStatusResponse {
  data: IPropertyStatus[];
}

export interface IHeader {
  header_image: string | null;
  header_title: string | null;
  header_img_alt_text: string | null;
}

export interface IRent {
  rent_image: string | null;
  rent_title: string | null;
  rent_tagline: string | null;
  rent_description: string | null;
  rent_img_alt_text: string | null;
}

export interface IRentProcess {
  heading: string | null;
  steps: [{ name: string; description: string }];
}

export interface IRentConsider {
  heading: string | null;
  considerations: [
    {
      name: string;
      image: string;
    },
  ];
}

export interface IRentCommunity {
  rent_community_image: string | null;
  rent_community_title: string | null;
  rent_community_description: string | null;
  rent_community_img_alt_text: string | null;
}

export interface IFAQ {
  id: number;
  question: string;
  answer: string;
}

export interface IOffPlan {
  off_plan_image: string | null;
  off_plan_title: string | null;
  off_plan_tagline: string | null;
  off_plan_description: string | null;
  off_plan_img_alt_text: string | null;
}

export interface IOffPlanWhyBuy {
  off_plan_why_buy_title: string | null;
  off_plan_why_buy_tagline: string | null;
  off_plan_why_buy_description: string | null;
}

export interface IOffPlanBest {
  off_plan_best_title: string | null;
  off_plan_best_description: string | null;
}

export interface IOffPlanType {
  image: string | null;
  title: string | null;
  highlights: string[];
  description: string | null;
  img_alt_text: string | null;
}

export interface IOffPlanBuy {
  image: string | null;
  title: string | null;
  heading: string | null;
  highlights: string[];
  description: string | null;
  img_alt_text: string | null;
}

export interface IPropertyDetail {
  id: number;
  name: string;
  header: IHeader | null;
  rent: IRent | null;
  rent_process: IRentProcess | null;
  rent_consider: IRentConsider | null;
  rent_community: IRentCommunity | null;
  faqs: IFAQ[];
  off_plan: IOffPlan | null;
  off_plan_why_buy: IOffPlanWhyBuy | null;
  off_plan_best: IOffPlanBest | null;
  off_plan_type: IOffPlanType[];
  off_plan_buy: IOffPlanBuy | null;
  seo_data: ISeoData;
}
export interface ISeoData {
  meta_title: string;
  meta_description: string;
  meta_keyword: string;
  canonical_url: string;
}

export interface IPropertyDetailResponse {
  data: IPropertyDetail;
}
