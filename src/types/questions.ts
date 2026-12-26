import type { ChartSectionApiData } from "@/components/charts/types";

export interface IQuestion {
  id: number;
  slug: string;
  question: string;
  country?: {
    id: number;
    slug: string;
    name?: string | null;
  } | null;
  city?: {
    id: number;
    slug: string;
    name?: string | null;
  } | null;
  questionCategory?: {
    id: number;
    slug: string;
    question_category_name: string;
  } | null;
  question_category?: {
    id: number;
    slug: string;
    name?: string | null;
    question_category_name?: string | null;
  } | null;
  category?: {
    id?: number;
    slug?: string | null;
    name?: string | null;
    question_category_name?: string | null;
  } | null;
}

export interface IQuestionCategory {
  id: number;
  slug: string;
  question_category_name: string;
  image?: string | null;
  image_alt?: string | null;
  questions_count?: number;
}

export interface IQuestionCategoryApiResponse {
  data: IQuestionCategory[];
}

export interface IQuestionCategoryDetail extends ChartSectionApiData {
  id: number;
  slug: string;
  image?: string | null;
  question_category_name: string;
  image_alt?: string | null;
  hero?: {
    title?: string | null;
    description?: string | null;
    image?: string | null;
    img_alt?: string | null;
  } | null;
  ai_answer?: string | null;
  key_points?: string[] | null;
  seo_data?: {
    meta_title?: string | null;
    meta_description?: string | null;
    meta_keyword?: string | null;
    canonical_url?: string | null;
  } | null;
  country_id?: number | null;
  city_id?: number | null;
  country?: {
    id: number;
    slug: string;
    name?: string | null;
  } | null;
  city?: {
    id: number;
    slug: string;
    name?: string | null;
  } | null;
}

export interface IQuestionDetail extends ChartSectionApiData {
  id: number;
  slug: string;
  question: string;
  answer: string;
  key_takeaways?: string[] | null;
  highlights?: {
    label: string;
    value: string;
  }[] | null;
  seo_data?: {
    meta_title?: string | null;
    meta_description?: string | null;
    meta_keyword?: string | null;
    canonical_url?: string | null;
  } | null;
  questionCategory?: {
    id: number;
    slug: string;
    question_category_name: string;
  } | null;
  question_category?: {
    id: number;
    slug: string;
    name?: string | null;
    question_category_name?: string | null;
  } | null;
  country?: {
    id: number;
    slug: string;
    name?: string | null;
  } | null;
  city?: {
    id: number;
    slug: string;
    name?: string | null;
  } | null;
}


