export interface Property {
  id: number;
  name: string;
  slug: string;
  project_name: string;
  description: string;        // HTML string
  address: string;            // HTML string
  latitude: string;
  longitude: string;
  permit_number: number | null;
  unit_reference: string;
  added_on_date: string | null;
  price: number | null;
  size_sq_ft: number;
  no_of_parking: number;
  no_of_bathroom: number;
  status: string;
  luxury: number;             // seems like 0 or 1
  ask_for_price: number;      // 0 or 1 flag
  ask_for_size: number;       // 0 or 1 flag
  virtual_tour_url: string | null;
  brochure: string | null;
  bedroom: string;            // e.g. "4"
  category: string;           // e.g. "Villa"
  city: string;
  district: string;
  community_area: string;
  sub_community: string | null;
  developer: string;
  property_type: string;      // e.g. "Buy"
  meta_title: string;
  meta_description: string;
  meta_keyword: string;
  canonical_url: string;
  floor_plan_image: string;
  floor_plan_description: string; // HTML string
  video_id: string | null;
  video_title: string | null;
  video_description: string | null;
  video_image: string | null;
  video_img_alt: string | null;
  video_uploade_date: string | null;
  video_duration: string | null;
  highlights: string;         // JSON stringified array
  features_and_amenities: string;  // JSON stringified object
  payment_plans: string;      // JSON stringified array
}

export interface ApiResponse {
  intent: string;
  reply: string;
  display_results: Property[];
}
