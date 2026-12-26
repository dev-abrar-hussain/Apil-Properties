import type { IFaq, ISeoData } from "@/types/common";

export interface BestRealEstateAgentApiResponse<T> {
  data: T;
}

export interface BestRealEstateAgentStatItem {
  value?: string | null;
  label?: string | null;
  title?: string | null;
  description?: string | null;
}

export interface BestRealEstateAgentStep {
  title?: string | null;
  description?: string | null;
}

export interface BestRealEstateAgentSelectorItem {
  property_type?: string | null;
  title?: string | null;
  description?: string | null;
  highlight_points?: string[] | null;
}

export interface BestRealEstateAgentFeedbackItem {
  name?: string | null;
  role?: string | null;
  title?: string | null;
  feedback?: string | null;
  description?: string | null;
  quote?: string | null;
}

export interface BestRealEstateAgentPageData {
  id: number;
  hero?: {
    top_title?: string | null;
    top_description?: string | null;
    title?: string | null;
    description?: string | null;
    img_alt?: string | null;
    image_name?: string | null;
    highlight_lines?: string[] | null;
  } | null;
  stats_section?: {
    items?: BestRealEstateAgentStatItem[] | null;
  } | null;
  guided_process?: {
    title?: string | null;
    description?: string | null;
    highlight_lines?: string[] | null;
    steps?: BestRealEstateAgentStep[] | null;
  } | null;
  interactive_selector?: {
    title?: string | null;
    description?: string | null;
    items?: BestRealEstateAgentSelectorItem[] | null;
  } | null;
  why_choose_apil?: {
    title?: string | null;
    description?: string | null;
    highlight_points?: string[] | null;
    feedback_title?: string | null;
    feedback_items?: BestRealEstateAgentFeedbackItem[] | null;
  } | null;
  section_1?: {
    title?: string | null;
    description?: string | null;
  } | null;
  section_2?: {
    title?: string | null;
    description?: string | null;
  } | null;
  section_3?: {
    title?: string | null;
    description?: string | null;
  } | null;
  section_4?: {
    title?: string | null;
    description?: string | null;
  } | null;
  section_5?: {
    title?: string | null;
    description?: string | null;
  } | null;
  seo_data?: ISeoData | null;
  faqs?: Array<IFaq & { question?: string | null; answer?: string | null }> | null;
}
