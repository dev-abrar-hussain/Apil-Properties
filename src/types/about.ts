import { ISeoData } from "./common";

interface IPropertyDetail {
  property_title: string;
  property_first_description: string;
  property_second_description: string;
}

interface IWhyChooseUs {
  choose_title: string;
  choose_description: string;
  choose_detail_lists: Array<{
    existing_image: boolean;
    image_name: string;
    img_alt?: string;
    title: string;
    description: string;
  }>;
}

interface IOurCommitment {
  commitment_title: string;
  commitment_description: string;
  commitment_first_image: string;
  commitment_first_img_alt: string | null;
  commitment_second_image: string | null;
  commitment_second_img_alt: string | null;
  commitment_third_image: string | null;
  commitment_third_img_alt: string | null;
}

export interface IAboutData {
  video: {
    video_id: string;
    video_title: string;
    video_description: string;
    video_image: string;
    video_img_alt: string;
    video_uploade_date: string;
    video_duration: string;
  };
  apil_properties_detail: IPropertyDetail;
  why_choose_us: IWhyChooseUs;
  our_commitment: IOurCommitment;
  seo_data: ISeoData;
}
export interface IaboutPageApiResponse<T> {
  data: T;
}
