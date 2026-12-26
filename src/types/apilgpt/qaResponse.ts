// types/Category.ts

export interface Category {
  name: string;
  slug: string;
}

export interface CategoryResponse {
  categories: Category[];
}


export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string;
  category_slug: string;
  question_slug: string;
  full_url_slug: string;
}

export interface CategoryFaqResponse {
  faqs: Faq[];
}

export interface AnswerResponse {
  id: string;
  question: string;
  answer: string;
  category: string;
  category_slug: string;
  question_slug: string;
  full_url_slug: string;
}

