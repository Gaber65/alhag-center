export type Locale = 'ar' | 'en';
export type ThemeMode = 'dark' | 'light';

export interface StoreSetting {
  id: number;
  name_ar: string;
  name_en: string;
  subtitle_ar: string;
  subtitle_en: string;
  slogan_ar: string;
  slogan_en: string;
  address_ar: string;
  address_en: string;
  phone_primary: string;
  phone_secondary: string | null;
  whatsapp: string;
  facebook_url: string;
  followers_count: number;
  services_ar: string;
  services_en: string;
  working_hours_ar: string;
  working_hours_en: string;
}

export interface Category {
  id: number;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  icon_key: string;
  sort_order: number;
  is_active: boolean;
}

export interface Product {
  id: number;
  category_id: number;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  badge_ar: string | null;
  badge_en: string | null;
  sizes_ar: string | null;
  sizes_en: string | null;
  price: number | null;
  image_url: string;
  source_post_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  category?: {
    id: number;
    slug: string;
    name_ar: string;
    name_en: string;
  };
}

export interface StorefrontPayload {
  settings: StoreSetting;
  categories: Category[];
  products: Product[];
}
