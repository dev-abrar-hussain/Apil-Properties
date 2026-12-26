// import { ISeoData} from "./common";
export interface MortgageData {
  data: MortgageItem[];
}

export interface MortgageItem {
  id: number;
  header: Header;
  need: Need;
  sure: Sure;
  faqs: FAQ[];
  seo_data: ISeoData;
}
export interface ISeoData {
  meta_title: string;
  meta_description: string;
  meta_keyword: string;
  permalink: string;
}

export interface Header {
  header_image: string;
  header_title: string;
  header_description: string;
  header_img_alt_text: string;
}

export interface Need {
  needs: NeedItem[];
  heading: string;
}

export interface NeedItem {
  image: string;
  title: string;
  description?: string | null;
  img_alt_text: string;
}

export interface Sure {
  sure_image: string;
  sure_title: string;
  sure_description: string;
  sure_img_alt_text: string;
}

export interface FAQ {
  id: number;
  question: string;
  answer: string;
}
