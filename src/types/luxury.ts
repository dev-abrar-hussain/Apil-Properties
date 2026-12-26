interface PropertyData {
  id: number;
  luxury_property_name: string;
  banner_image: string | null;
  best_luxury: {
    best_luxury_image: string | null;
    best_luxury_title: string | null;
    best_luxury_tagline: string | null;
    best_luxury_description: string | null;
  };
  assembly: {
    assembly_image: string | null;
    assembly_title: string | null;
    assembly_tagline: string | null;
    assembly_description: string | null;
  };
  type: Array<{
    image: string | null;
    title: string | null;
    description: string | null;
  }>;
  investment: Array<{
    image: string | null;
    title: string | null;
    description: string | null;
  }>;
  help: {
    help_title: string | null;
    help_highlights: Array<{ highlight: string | null }>;
    help_description: string | null;
  };
  broad_range: BroadRangeItem[];

  faqs: Array<{
    id: number;
    question: string;
    answer: string;
  }>;
  seo_data: {
    meta_title: string;
    meta_description: string;
    meta_keyword: string;
    canonical_url: string;
  };
}
interface BroadRangeItem {
  image: string;
  title: string;
  description: string;
}

export interface ILuxuryResponse {
  data: PropertyData[];
}
