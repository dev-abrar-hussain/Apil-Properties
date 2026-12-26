export interface IAgent {
  id: number;
  name: string;
  phone_number: string;
  whatsapp_number?: string;
  email: string;
  details?: string;
  speaks?: string;
  rera_number?: string;
  experience?: number;
  image?: string;
  image_alt?: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  permalink?: string;
}
