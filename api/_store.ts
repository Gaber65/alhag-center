import crypto from 'node:crypto';

export interface StoreState {
  settings: {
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
  };
  categories: Array<{
    id: number;
    slug: string;
    name_ar: string;
    name_en: string;
    description_ar: string;
    description_en: string;
    icon_key: string;
    sort_order: number;
    is_active: boolean;
  }>;
  products: Array<{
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
  }>;
  admin_password?: string;
}

const STORE_KEY = 'alhag_center_store_v1';

export const DEFAULT_STORE_STATE: StoreState = {
  settings: {
    id: 1,
    name_ar: 'سنتر الحاج عبد الرحيم',
    name_en: 'Al Hag Abdelrahim Center',
    subtitle_ar: 'لتجهيز العرائس والمفروشات وملابس الأسرة',
    subtitle_en: 'Bridal Trousseau, Home Textiles & Family Apparel',
    slogan_ar: 'ثقة • جودة • خدمة متميزة',
    slogan_en: 'Trust • Quality • Distinguished Service',
    address_ar: 'بدهل، مركز سمسطا، محافظة بني سويف',
    address_en: 'Badahl, Sumusta District, Beni Suef Governorate',
    phone_primary: '01002606591',
    phone_secondary: '01064600052',
    whatsapp: '201002606591',
    facebook_url: 'https://www.facebook.com/Alhagshops',
    followers_count: 2900,
    services_ar: 'التوصيل متاح • حجز واستفسار أونلاين • التسوق المباشر بالسنتر',
    services_en: 'Delivery Available • Online Reservation • In Store Shopping',
    working_hours_ar: 'يومياً من 10:00 صباحاً حتى 11:00 مساءً',
    working_hours_en: 'Daily from 10:00 AM to 11:00 PM',
  },
  categories: [
    {
      id: 1,
      slug: 'bridal-textiles',
      name_ar: 'تجهيز العرائس والمفروشات',
      name_en: 'Bridal Trousseau & Textiles',
      description_ar: 'أطقم فوط خامات تركي بجميع المقاسات والألوان ومفارش سرير مختارة بعناية لتجهيز العرائس.',
      description_en: 'Turkish cotton towel sets in all sizes and colors alongside curated bedspreads for bridal preparation.',
      icon_key: 'Sparkle',
      sort_order: 1,
      is_active: true,
    },
    {
      id: 2,
      slug: 'womens-abayas',
      name_ar: 'العبايات والأزياء النسائية',
      name_en: 'Abayas & Womenswear',
      description_ar: 'تشكيلة متجددة من العبايات الصيفي والشتوي وعبايات الاستقبال المطرزة بجميع المقاسات والموديلات.',
      description_en: 'Curated seasonal and embroidered reception abayas crafted across all sizes and silhouettes.',
      icon_key: 'CoatHanger',
      sort_order: 2,
      is_active: true,
    },
    {
      id: 3,
      slug: 'family-winter',
      name_ar: 'ملابس الأسرة والكوليكشن الشتوي',
      name_en: 'Family & Winter Collection',
      description_ar: 'ترنجات شتوي، ملابس خروج أولادي، وأطقم داخلية وحرارية أصلية للرجال والنساء والأطفال.',
      description_en: 'Heavyweight winter tracksuits, boys casual wear, and authentic thermal innerwear for the entire family.',
      icon_key: 'TShirt',
      sort_order: 3,
      is_active: true,
    },
    {
      id: 4,
      slug: 'school-bags',
      name_ar: 'الشنط ومستلزمات المدارس',
      name_en: 'School Bags & Uniforms',
      description_ar: 'شنط مدارس وترولي بتقفيل متين وخامات ثقيلة لكل المراحل الدراسية مع الزي المدرسي بمختلف المقاسات.',
      description_en: 'Heavy duty school backpacks, trolley sets, and school uniforms tailored for primary, prep, and secondary students.',
      icon_key: 'Backpack',
      sort_order: 4,
      is_active: true,
    },
  ],
  products: [
    {
      id: 1,
      category_id: 1,
      title_ar: 'أطقم فوط ماربيلا خامات تركي للعرائس',
      title_en: 'Marbella Turkish Cotton Bridal Towel Sets',
      description_ar: 'أطقم فوط علب فاخرة بخامات تركي عالية الكثافة والنعومة، متوفرة بجميع المقاسات والألوان لتجهيز العرائس.',
      description_en: 'Boxed luxury towel sets crafted from soft high density Turkish cotton across full bridal sizes and shades.',
      badge_ar: 'خامات تركي',
      badge_en: 'Turkish Cotton',
      sizes_ar: 'جميع المقاسات والألوان متاحة',
      sizes_en: 'All sizes and colors available',
      price: null,
      image_url: '/images/products/bridal-turkish-towels.jpg',
      source_post_url: 'https://www.facebook.com/reel/1533295978232257/',
      is_featured: true,
      is_active: true,
      sort_order: 1,
    },
    {
      id: 2,
      category_id: 2,
      title_ar: 'تشكيلة العبايات الصيفي والمطرزة',
      title_en: 'Embroidered Summer & Everyday Abayas',
      description_ar: 'موديلات متنوعة من العبايات بتطريزات هادئة وخامات مريحة تناسب الاستخدام اليومي والاستقبال.',
      description_en: 'Versatile embroidered abaya designs with breathable fabrics suited for daily wear and home hosting.',
      badge_ar: 'موديلات متجددة',
      badge_en: 'New Arrivals',
      sizes_ar: 'متوفر جميع المقاسات حتى الخاصة',
      sizes_en: 'All sizes including plus sizes',
      price: null,
      image_url: '/images/products/womens-embroidered-abayas.jpg',
      source_post_url: 'https://www.facebook.com/reel/4397686493801094/',
      is_featured: true,
      is_active: true,
      sort_order: 2,
    },
    {
      id: 3,
      category_id: 2,
      title_ar: 'عبايات استقبال ومناسبات بتفاصيل راقية',
      title_en: 'Formal Reception & Occasion Abayas',
      description_ar: 'قصات انسيابية أنيقة بخامات مختارة بعناية وتقفيل متقن يناسب العرائس والمناسبات العائلية.',
      description_en: 'Flowing formal silhouettes tailored with refined fabrics for brides and family gatherings.',
      badge_ar: 'تجهيز عرائس',
      badge_en: 'Bridal Pick',
      sizes_ar: 'مقاسات متعددة',
      sizes_en: 'Multiple sizes',
      price: null,
      image_url: '/images/products/womens-reception-abaya.jpg',
      source_post_url: 'https://www.facebook.com/reel/2620880141766348/',
      is_featured: true,
      is_active: true,
      sort_order: 3,
    },
    {
      id: 4,
      category_id: 3,
      title_ar: 'طقم كلسون GR الأصلي (رجالي • حريمي • أطفالي)',
      title_en: 'Original GR Thermal Innerwear Set (Men, Women & Kids)',
      description_ar: 'كلسون GR الأصلي بأعلى جودة وخامة قطنية حرارية مريحة للتدفئة في الشتاء لجميع أفراد الأسرة.',
      description_en: 'Authentic GR thermal cotton innerwear offering reliable winter warmth for men, women, and children.',
      badge_ar: 'GR الأصلي',
      badge_en: 'Authentic GR',
      sizes_ar: 'رجالي • حريمي • أطفالي',
      sizes_en: 'Men • Women • Kids sizes',
      price: null,
      image_url: '/images/products/family-gr-thermal-pack.jpg',
      source_post_url: 'https://www.facebook.com/Alhagshops/posts/pfbid0JtQdkDorWbuWUqSSSw6sZQNcRV2ZCCCEvsBJpa4aGM8MKTcqgD1L4Jx13hyxnaf4l',
      is_featured: true,
      is_active: true,
      sort_order: 4,
    },
    {
      id: 5,
      category_id: 3,
      title_ar: 'الكوليكشن الشتوي وترنجات الأسرة',
      title_en: 'Winter Tracksuits & Boys Casual Collection',
      description_ar: 'تشكيلة الشتاء الكاملة من الترنجات الثقيلة وملابس الخروج الأولادي بخامات تتحمل الاستخدام المتكرر.',
      description_en: 'Complete winter assortment of heavyweight tracksuits and boys casual outfits built for durability.',
      badge_ar: 'كوليكشن الشتاء',
      badge_en: 'Winter Collection',
      sizes_ar: 'أولادي ورجالي وحريمي',
      sizes_en: 'Youth and adult sizes',
      price: null,
      image_url: '/images/products/family-winter-tracksuit.jpg',
      source_post_url: 'https://www.facebook.com/reel/1085997027396548/',
      is_featured: true,
      is_active: true,
      sort_order: 5,
    },
    {
      id: 6,
      category_id: 4,
      title_ar: 'شنط مدارس ترولي وظهر بخامة ثقيلة',
      title_en: 'Heavy Duty Trolley & 3D School Backpacks',
      description_ar: 'شنط مدارس لكل الأعمار بخامة ثقيلة وتقفيل عالي المستوى يتحمل ضغط الدراسة اليومي.',
      description_en: 'Reinforced trolley and school backpacks with durable zippers and high grade stitching for daily school use.',
      badge_ar: 'خامة ثقيلة',
      badge_en: 'Heavy Duty',
      sizes_ar: 'رياض أطفال • ابتدائي • إعدادي • ثانوي',
      sizes_en: 'KG • Primary • Prep • Secondary',
      price: null,
      image_url: '/images/products/school-unicorn-trolley.jpg',
      source_post_url: 'https://www.facebook.com/Alhagshops/posts/pfbid0hEQRVHFMUMjYvyLHnbuZkerfqkC5Jd22nu95XdtCaa9ZPzytkM7hUxkhMWCu4bbMl',
      is_featured: true,
      is_active: true,
      sort_order: 6,
    },
    {
      id: 7,
      category_id: 4,
      title_ar: 'الزي المدرسي المتكامل وأطقم الشنط',
      title_en: 'School Uniforms & Coordinated Bag Sets',
      description_ar: 'لبس مدارس ابتدائي وإعدادي بمقاسات متنوعة وخامات عملية مع تشكيلة شنط متناسقة في مكان واحد.',
      description_en: 'Primary and preparatory school uniforms in all student sizes paired with matching backpack sets.',
      badge_ar: 'تجهيز مدارس',
      badge_en: 'Back to School',
      sizes_ar: 'جميع مقاسات الابتدائي والإعدادي',
      sizes_en: 'Full primary and prep sizing',
      price: null,
      image_url: '/images/products/school-uniform-and-bag.jpg',
      source_post_url: 'https://www.facebook.com/reel/2311155919659006/',
      is_featured: true,
      is_active: true,
      sort_order: 7,
    },
    {
      id: 8,
      category_id: 4,
      title_ar: 'شنط ظهر مدرسية متعددة الجيوب',
      title_en: 'Multi Compartment Ergonomic School Bags',
      description_ar: 'تصميم عملي مريح للظهر مع جيوب منظمة وسوست قوية وألوان تناسب البنات والأولاد.',
      description_en: 'Ergonomic padded back design with organized compartments and sturdy zippers for boys and girls.',
      badge_ar: 'تقفيل ممتاز',
      badge_en: 'Premium Finish',
      sizes_ar: 'مقاسات متعددة',
      sizes_en: 'Assorted sizes',
      price: null,
      image_url: '/images/products/school-stitch-trolley.jpg',
      source_post_url: 'https://www.facebook.com/Alhagshops/posts/pfbid0269pUNMdtWjD3mD9BHYDVugLfGp9n52tLMN9jZUr7V8YAzz3WwnkRkhFT7cNtTMNDl',
      is_featured: false,
      is_active: true,
      sort_order: 8,
    },
  ],
};

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

export async function readStoreState(): Promise<StoreState> {
  const kv = getKvConfig();
  if (!kv) return structuredClone(DEFAULT_STORE_STATE);

  try {
    const resp = await fetch(`${kv.url}/get/${STORE_KEY}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
    });
    if (!resp.ok) return structuredClone(DEFAULT_STORE_STATE);
    const data = (await resp.json()) as { result?: string | null };
    if (!data.result) return structuredClone(DEFAULT_STORE_STATE);
    return JSON.parse(data.result) as StoreState;
  } catch {
    return structuredClone(DEFAULT_STORE_STATE);
  }
}

export async function writeStoreState(state: StoreState): Promise<boolean> {
  const kv = getKvConfig();
  if (!kv) return false;
  const resp = await fetch(`${kv.url}/set/${STORE_KEY}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(state),
  });
  return resp.ok;
}

export function attachCategories(state: StoreState) {
  const catMap = new Map(state.categories.map((c) => [c.id, c]));
  return state.products.map((p) => {
    const c = catMap.get(p.category_id);
    return {
      ...p,
      category: c ? { id: c.id, slug: c.slug, name_ar: c.name_ar, name_en: c.name_en } : undefined,
    };
  });
}

function getSigningSecret(): string {
  return process.env.ADMIN_TOKEN_SECRET || 'alhag-center-vercel-secret-2026';
}

export function signAdminToken(): string {
  const payload = String(Date.now());
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export function getAdminPassword(state: StoreState): string {
  return state.admin_password || process.env.ADMIN_PASSWORD || 'alhag2026';
}
