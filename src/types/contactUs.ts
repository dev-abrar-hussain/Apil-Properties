import type { ISeoData } from "./common";

interface IImage {
  image: string;
  alt_text: string;
}

interface ISocialMedia {
  image: string;
  img_alt_text: string;
  url: string;
}
export interface IContactUs {
  id: number;
  latitude: number | string;
  longitude: number | string;
  title: string;
  description: string;
  email: string;
  phone_number: string;
  whatsapp_number: string;
  address: string;
  city: string;
  postal_code: string;
  country?: string | { id?: number; name?: string; slug?: string } | null;
  social_media: ISocialMedia[];
  image_heading: string;
  images: IImage[];
  footer_description: string;
  seo_data: ISeoData;
}

export interface IContactUsResponse {
  data: IContactUs[];
}
