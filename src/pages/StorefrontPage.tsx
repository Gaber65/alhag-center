import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AddressBook,
  ArrowUpRight,
  ArrowsClockwise,
  Bag,
  CaretDown,
  Check,
  CheckCircle,
  Clock,
  DownloadSimple,
  Eye,
  FacebookLogo,
  LinkSimple,
  MagnifyingGlass,
  MapPin,
  Minus,
  Phone,
  Plus,
  Printer,
  ShieldCheck,
  Storefront,
  Trash,
  Truck,
  UsersThree,
  WhatsappLogo,
  X,
} from '@phosphor-icons/react';
import { Navbar } from '../components/Navbar';
import { AlhagLogo } from '../components/AlhagLogo';
import { BusinessCardBack, BusinessCardFront } from '../components/ExecutiveBusinessCard';
import { TaglineRevealSection } from '../components/TaglineRevealSection';
import { ScrollReveal } from '../components/ScrollReveal';
import { useApp } from '../context/AppContext';
import { downloadBusinessCardPng } from '../utils/exportBusinessCard';
import type { Category, Product, StoreSetting, StorefrontPayload } from '../types/store';

interface BagItem {
  product: Product;
  qty: number;
}

const DEPT_COVER_IMAGES: Record<string, string> = {
  'bridal-textiles': '/images/products/bridal-turkish-towels.jpg',
  'womens-abayas': '/images/products/womens-embroidered-abayas.jpg',
  'family-winter': '/images/products/family-gr-thermal-pack.jpg',
  'school-bags': '/images/products/school-unicorn-trolley.jpg',
};

export const StorefrontPage: React.FC = () => {
  const { locale, t, isRtl } = useApp();

  const [data, setData] = useState<StorefrontPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // WhatsApp Inquiry Bag (for brides & families collecting multiple items)
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState<boolean>(false);
  const [bagNote, setBagNote] = useState<string>('');

  // Business Card Studio controls
  const [heroCardFlipped, setHeroCardFlipped] = useState<boolean>(false);
  const [studioMode, setStudioMode] = useState<'both' | '3d'>('both');
  const [studioFlipped, setStudioFlipped] = useState<boolean>(false);
  const [customQrUrl, setCustomQrUrl] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.origin : 'https://alhag-center.vercel.app'
  );

  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const fetchStorefront = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const resp = await fetch('/api/storefront');
      if (!resp.ok) throw new Error('Failed to load storefront');
      const json: StorefrontPayload = await resp.json();
      setData(json);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStorefront();
  }, [fetchStorefront]);

  const fallbackSettings: StoreSetting = {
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
  };

  const settings = data?.settings || fallbackSettings;
  const categories: Category[] = data?.categories || [];
  const products: Product[] = data?.products || [];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategoryId !== 'all' && p.category_id !== selectedCategoryId) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        p.title_ar,
        p.title_en,
        p.description_ar,
        p.description_en,
        p.badge_ar || '',
        p.badge_en || '',
        p.sizes_ar || '',
        p.sizes_en || '',
        p.category?.name_ar || '',
        p.category?.name_en || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, selectedCategoryId, searchQuery]);

  const totalBagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.qty, 0),
    [bagItems]
  );

  const addToBag = (product: Product) => {
    setBagItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateBagQty = (productId: number, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromBag = (productId: number) => {
    setBagItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const buildWhatsappLink = (customMessage?: string) => {
    const base = `https://wa.me/${settings.whatsapp}`;
    if (!customMessage) return base;
    return `${base}?text=${encodeURIComponent(customMessage)}`;
  };

  const buildBagWhatsappLink = () => {
    const lines = [
      t.catalog.bagWhatsappHeader,
      '',
      ...bagItems.map((item, idx) => {
        const name = isRtl ? item.product.title_ar : item.product.title_en;
        return `${idx + 1}. ${name} (×${item.qty})`;
      }),
    ];
    if (bagNote.trim()) {
      lines.push('', `${t.catalog.bagNoteLabel}: ${bagNote.trim()}`);
    }
    return buildWhatsappLink(lines.join('\n'));
  };

  const handleDownloadVCard = () => {
    const orgName = locale === 'ar' ? settings.name_ar : settings.name_en;
    const note = locale === 'ar' ? settings.subtitle_ar : settings.subtitle_en;
    const adr = locale === 'ar' ? settings.address_ar : settings.address_en;
    const vcfLines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${orgName}`,
      `ORG:${orgName}`,
      `TITLE:${note}`,
      `TEL;TYPE=CELL,VOICE:+2${settings.phone_primary}`,
      settings.phone_secondary ? `TEL;TYPE=WORK,VOICE:+2${settings.phone_secondary}` : '',
      `ADR;TYPE=WORK:;;${adr};;;;`,
      `URL:${customQrUrl || settings.facebook_url}`,
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\r\n');

    const blob = new Blob([vcfLines], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alhag-abdelrahim-center.vcf';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSelectDepartment = (catId: number) => {
    setSelectedCategoryId(catId);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0B172A] dark:bg-[#061121] dark:text-[#F5ECD5] transition-colors duration-300 ease-weighted">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[60] rounded-xl bg-[#07152B] px-4 py-2 text-[#F4DDA0] button-sm"
      >
        {t.skipToContent}
      </a>

      <Navbar settings={settings} bagCount={totalBagCount} onOpenBag={() => setBagOpen(true)} />

      <main id="main-content">
        {/* 1. EDITORIAL BOUTIQUE HERO SECTION (Material Design 3 Split Showcase) */}
        <section id="hero" className="pt-8 sm:pt-12 pb-16 sm:pb-24 px-4 sm:px-6">
          <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 max-w-[680px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD2B5] dark:border-[#C9A24D]/40 bg-white dark:bg-[#0B1B33] px-3.5 py-1.5 text-[#8A681D] dark:text-[#E2C477] m3-card">
                <MapPin size={15} weight="fill" />
                <span className="caption-3">{t.hero.locationBadge}</span>
              </div>

              <h1 className="heading-1 hero-heading-gradient mt-6">
                <span className="block">{t.hero.headlineLine1}</span>
                <span className="block mt-2">{t.hero.headlineLine2}</span>
              </h1>

              <p className="body-3 mt-5 max-w-[580px] text-slate-600 dark:text-slate-300">
                {t.hero.subheadline}
              </p>

              {/* Single Primary CTA */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={buildWhatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="button-md inline-flex items-center gap-2 rounded-xl bg-[#07152B] dark:bg-[#C9A24D] px-5 py-3 text-[#F4DDA0] dark:text-[#07152B] hover:bg-[#0E2448] dark:hover:bg-[#D7B360] active:scale-[0.98] transition-[background-color,transform] duration-300 ease-weighted m3-card"
                >
                  <WhatsappLogo size={20} weight="fill" />
                  <span>{t.hero.primaryCta}</span>
                </a>
              </div>

              {/* Material Design 3 Trust Proof Tiles */}
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex items-center gap-2.5 rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#0B1B33] p-3 m3-card">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FAF6EC] dark:bg-[#07152B] text-[#9A7524] dark:text-[#C9A24D]">
                    <UsersThree size={19} weight="duotone" />
                  </div>
                  <span className="caption-3 text-slate-800 dark:text-[#E8D7AD]">
                    {t.hero.proofFollowers}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#0B1B33] p-3 m3-card">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FAF6EC] dark:bg-[#07152B] text-[#9A7524] dark:text-[#C9A24D]">
                    <Truck size={19} weight="duotone" />
                  </div>
                  <span className="caption-3 text-slate-800 dark:text-[#E8D7AD]">
                    {t.hero.proofDelivery}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#0B1B33] p-3 m3-card">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FAF6EC] dark:bg-[#07152B] text-[#9A7524] dark:text-[#C9A24D]">
                    <Storefront size={19} weight="duotone" />
                  </div>
                  <span className="caption-3 text-slate-800 dark:text-[#E8D7AD]">
                    {t.hero.proofVariety}
                  </span>
                </div>
              </div>
            </div>

            {/* Boutique Visual Showcase Collage (Real Storefront + Matching Executive Card) */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-[#E7E0D3] dark:border-[#C9A24D]/25 bg-white dark:bg-[#0B1B33] p-4 sm:p-5 m3-card">
                {/* Interactive Flip Business Card matching user's uploaded design */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setHeroCardFlipped((prev) => !prev)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setHeroCardFlipped((prev) => !prev);
                    }
                  }}
                  aria-label={heroCardFlipped ? t.hero.flipToFront : t.hero.flipToBack}
                  className="perspective-card cursor-pointer rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]"
                >
                  <div
                    className={`relative preserve-3d transition-transform duration-500 ease-weighted ${
                      heroCardFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    <div className="backface-hidden">
                      <BusinessCardFront settings={settings} locale={locale} />
                    </div>
                    <div className="backface-hidden rotate-y-180 absolute inset-0">
                      <BusinessCardBack
                        settings={settings}
                        locale={locale}
                        websiteUrl={customQrUrl}
                      />
                    </div>
                  </div>
                </div>

                {/* Flip Control Row */}
                <div className="mt-3 flex items-center justify-between gap-2 px-1">
                  <span className="caption-4 text-slate-500 dark:text-[#CBB88A]">
                    {t.hero.cardPreviewCaption}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHeroCardFlipped((prev) => !prev)}
                    className="button-xsm inline-flex items-center gap-1.5 rounded-lg border border-[#E5DEC9] dark:border-[#C9A24D]/35 bg-[#FAF8F5] dark:bg-[#07152B] px-2.5 py-1.5 text-[#07152B] dark:text-[#F3DDA1] hover:bg-[#F2ECE0] dark:hover:bg-white/5"
                  >
                    <ArrowsClockwise size={14} />
                    <span>{heroCardFlipped ? t.hero.flipToFront : t.hero.flipToBack}</span>
                  </button>
                </div>

                {/* Real Showroom Photography Strip (3 authentic photos) */}
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#ECE6DA] dark:border-[#C9A24D]/20">
                    <img
                      src="/images/products/storefront-sign.jpg"
                      alt={t.hero.realSignCaption}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#ECE6DA] dark:border-[#C9A24D]/20">
                    <img
                      src="/images/products/bridal-turkish-towels.jpg"
                      alt={isRtl ? 'أطقم فوط تركي للعرائس' : 'Bridal Turkish towels'}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#ECE6DA] dark:border-[#C9A24D]/20">
                    <img
                      src="/images/products/womens-embroidered-abayas.jpg"
                      alt={isRtl ? 'عبايات مطرزة' : 'Embroidered abayas'}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. VISUAL DEPARTMENTS SHOWCASE (Real Cover Photography + Item Counts) */}
        <section
          id="departments"
          className="py-16 sm:py-24 px-4 sm:px-6 border-t border-[#EAE4D8] dark:border-[#C9A24D]/15 bg-white dark:bg-[#081529]"
        >
          <div className="mx-auto max-w-6xl">
            <ScrollReveal>
              <span className="caption-3 uppercase tracking-widest text-[#9A7524] dark:text-[#C9A24D]">
                {t.departments.eyebrow}
              </span>
              <h2 className="heading-2 mt-2 max-w-[680px] text-[#07152B] dark:text-[#F8F3E6]">
                {t.departments.heading}
              </h2>
              <p className="body-3 mt-4 max-w-[640px] text-slate-600 dark:text-slate-300">
                {t.departments.subheading}
              </p>
            </ScrollReveal>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((cat, idx) => {
                const count = products.filter((p) => p.category_id === cat.id).length;
                const coverImg = DEPT_COVER_IMAGES[cat.slug] || '/images/products/storefront-sign.jpg';
                return (
                  <ScrollReveal key={cat.id} delayMs={idx * 60}>
                    <button
                      type="button"
                      onClick={() => handleSelectDepartment(cat.id)}
                      className="group flex h-full w-full flex-col justify-between text-start rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-[#FAF8F5] dark:bg-[#0B1B33] p-2 m3-card transition-[transform,box-shadow] duration-500 ease-weighted hover:-translate-y-1 hover:m3-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]"
                    >
                      <div className="w-full">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-200 dark:bg-[#07152B]">
                          <img
                            src={coverImg}
                            alt={isRtl ? cat.name_ar : cat.name_en}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 ease-weighted group-hover:scale-105"
                          />
                          <span className="caption-3 absolute top-2.5 start-2.5 rounded-lg bg-[#07152B]/90 px-2.5 py-1 text-[#F4DDA0] tabular-nums">
                            {count} {t.catalog.itemsCountSuffix}
                          </span>
                        </div>

                        <div className="p-3.5">
                          <h3 className="title-2 text-[#07152B] dark:text-[#F4DDA0]">
                            {isRtl ? cat.name_ar : cat.name_en}
                          </h3>
                          <p className="body-6 mt-1.5 text-slate-600 dark:text-slate-300">
                            {isRtl ? cat.description_ar : cat.description_en}
                          </p>
                        </div>
                      </div>

                      <div className="px-3.5 pb-3 pt-1">
                        <span className="button-sm inline-flex items-center gap-1 text-[#8A681D] dark:text-[#E2C477] group-hover:underline">
                          <span>{t.departments.exploreDept}</span>
                          <ArrowUpRight size={16} />
                        </span>
                      </div>
                    </button>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. BOUTIQUE PRODUCT CATALOG (Search + Category Chips + Quick View + Inquiry Bag) */}
        <section
          id="catalog"
          className="py-16 sm:py-24 px-4 sm:px-6 border-t border-[#EAE4D8] dark:border-[#C9A24D]/15 bg-[#FAF8F5] dark:bg-[#061121]"
        >
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <span className="caption-3 uppercase tracking-widest text-[#9A7524] dark:text-[#C9A24D]">
                  {t.catalog.eyebrow}
                </span>
                <h2 className="heading-2 mt-2 max-w-[680px] text-[#07152B] dark:text-[#F8F3E6]">
                  {t.catalog.heading}
                </h2>
                <p className="body-3 mt-3 max-w-[640px] text-slate-600 dark:text-slate-300">
                  {t.catalog.subheading}
                </p>
              </div>

              {/* Material Design 3 Search Input */}
              <div className="relative w-full lg:w-80">
                <MagnifyingGlass
                  size={18}
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3.5 text-slate-400"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.catalog.searchPlaceholder}
                  className="body-5 w-full rounded-xl border border-[#E2DACB] dark:border-[#C9A24D]/30 bg-white dark:bg-[#0B1B33] ps-10 pe-4 py-2.5 text-[#07152B] dark:text-[#F6E9C8] placeholder:text-slate-400 focus:border-[#07152B] dark:focus:border-[#C9A24D] focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25 m3-card"
                />
              </div>
            </div>

            {/* Category Filter Chips */}
            <div className="mt-7 flex flex-wrap items-center gap-2" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategoryId === 'all'}
                onClick={() => setSelectedCategoryId('all')}
                className={`button-sm rounded-xl px-4 py-2 border transition-[background-color,color,transform] duration-300 ease-weighted active:scale-[0.98] ${
                  selectedCategoryId === 'all'
                    ? 'border-[#07152B] bg-[#07152B] text-[#F4DDA0] dark:border-[#C9A24D] dark:bg-[#C9A24D] dark:text-[#07152B]'
                    : 'border-[#E5DEC9] dark:border-[#C9A24D]/25 bg-white dark:bg-[#0B1B33] text-slate-700 dark:text-slate-200 hover:bg-[#F3EFE6] dark:hover:bg-white/10'
                }`}
              >
                {t.catalog.allCategories} ({products.length})
              </button>

              {categories.map((cat) => {
                const active = selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`button-sm rounded-xl px-4 py-2 border transition-[background-color,color,transform] duration-300 ease-weighted active:scale-[0.98] ${
                      active
                        ? 'border-[#07152B] bg-[#07152B] text-[#F4DDA0] dark:border-[#C9A24D] dark:bg-[#C9A24D] dark:text-[#07152B]'
                        : 'border-[#E5DEC9] dark:border-[#C9A24D]/25 bg-white dark:bg-[#0B1B33] text-slate-700 dark:text-slate-200 hover:bg-[#F3EFE6] dark:hover:bg-white/10'
                    }`}
                  >
                    {isRtl ? cat.name_ar : cat.name_en}
                  </button>
                );
              })}
            </div>

            {/* Catalog States */}
            {loading ? (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#0B1B33] p-2 animate-pulse"
                  >
                    <div className="aspect-[4/3] w-full rounded-lg bg-slate-200 dark:bg-[#13294B]" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-[#13294B]" />
                      <div className="h-6 w-3/4 rounded bg-slate-200 dark:bg-[#13294B]" />
                      <div className="h-10 w-full rounded-xl bg-slate-200 dark:bg-[#13294B]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="mt-10 rounded-2xl border border-red-200 dark:border-red-500/40 bg-white dark:bg-[#1A121B] p-8 text-center m3-card">
                <h3 className="title-1 text-red-900 dark:text-red-200">{t.catalog.errorTitle}</h3>
                <p className="body-5 mt-2 text-red-700 dark:text-red-300">{t.catalog.errorDesc}</p>
                <button
                  type="button"
                  onClick={fetchStorefront}
                  className="button-sm mt-4 inline-flex items-center gap-2 rounded-xl bg-[#07152B] px-4 py-2 text-[#F4DDA0]"
                >
                  <ArrowsClockwise size={16} />
                  <span>{t.catalog.retryBtn}</span>
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#0B1B33] p-10 text-center m3-card">
                <Storefront size={36} className="mx-auto text-[#9A7524] dark:text-[#C9A24D]" />
                <h3 className="title-1 mt-4 text-[#07152B] dark:text-[#F3DDA1]">
                  {t.catalog.emptyTitle}
                </h3>
                <p className="body-6 mt-2 max-w-md mx-auto text-slate-600 dark:text-slate-300">
                  {t.catalog.emptyDesc}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId('all');
                    setSearchQuery('');
                  }}
                  className="button-sm mt-6 inline-flex items-center gap-2 rounded-xl bg-[#07152B] dark:bg-[#C9A24D] px-4 py-2 text-[#F4DDA0] dark:text-[#07152B]"
                >
                  {t.catalog.resetFilter}
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => {
                  const title = isRtl ? product.title_ar : product.title_en;
                  const desc = isRtl ? product.description_ar : product.description_en;
                  const badge = isRtl ? product.badge_ar : product.badge_en;
                  const sizes = isRtl ? product.sizes_ar : product.sizes_en;
                  const catName = product.category
                    ? isRtl
                      ? product.category.name_ar
                      : product.category.name_en
                    : '';
                  const inBag = bagItems.some((i) => i.product.id === product.id);
                  const waLink = buildWhatsappLink(`${t.catalog.whatsappPrefillPrefix} ${title}`);

                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col justify-between rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#0B1B33] p-2 m3-card transition-[transform,box-shadow] duration-500 ease-weighted hover:-translate-y-1 hover:m3-card-hover"
                    >
                      <div>
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F2EFE8] dark:bg-[#07152B]">
                          <img
                            src={product.image_url}
                            alt={title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 ease-weighted group-hover:scale-105"
                          />
                          {badge ? (
                            <span className="caption-3 absolute top-2.5 start-2.5 rounded-lg bg-[#07152B]/90 px-2.5 py-1 text-[#F4DDA0]">
                              {badge}
                            </span>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => setQuickViewProduct(product)}
                            aria-label={t.catalog.quickViewBtn}
                            className="caption-3 absolute bottom-2.5 end-2.5 inline-flex items-center gap-1.5 rounded-lg border border-white/40 bg-white/95 px-2.5 py-1.5 text-[#07152B] shadow-md hover:bg-white transition-transform duration-300 ease-weighted active:scale-[0.98]"
                          >
                            <Eye size={14} />
                            <span>{t.catalog.quickViewBtn}</span>
                          </button>
                        </div>

                        <div className="p-4">
                          {catName ? (
                            <span className="caption-4 text-[#9A7524] dark:text-[#C9A24D]">
                              {catName}
                            </span>
                          ) : null}

                          <h3 className="title-2 mt-1 text-[#07152B] dark:text-[#F6E9C8]">
                            {title}
                          </h3>

                          <p className="body-6 mt-1.5 text-slate-600 dark:text-slate-300 line-clamp-2">
                            {desc}
                          </p>

                          {sizes ? (
                            <div className="caption-4 mt-3 inline-block rounded-lg border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-[#FAF8F5] dark:bg-[#07152B] px-2.5 py-1 text-slate-700 dark:text-[#DFCFA8]">
                              {sizes}
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-3 border-t border-[#F0ECE2] dark:border-[#C9A24D]/15">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          {product.price !== null ? (
                            <span className="title-2 tabular-nums font-semibold text-[#07152B] dark:text-[#F3DDA1]">
                              {product.price.toLocaleString()} {t.catalog.priceCurrency}
                            </span>
                          ) : (
                            <span className="caption-1 text-[#8A681D] dark:text-[#E2C477]">
                              {t.catalog.inquirePriceLabel}
                            </span>
                          )}

                          {product.source_post_url ? (
                            <a
                              href={product.source_post_url}
                              target="_blank"
                              rel="noreferrer"
                              title={t.catalog.viewOnFacebook}
                              aria-label={t.catalog.viewOnFacebook}
                              className="inline-flex items-center justify-center rounded-lg border border-[#E5DEC9] dark:border-[#C9A24D]/30 p-1.5 text-slate-600 dark:text-[#DFCFA8] hover:bg-[#FAF8F5] dark:hover:bg-white/5"
                            >
                              <FacebookLogo size={16} />
                            </a>
                          ) : null}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => addToBag(product)}
                            className={`button-xsm inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 transition-[background-color,transform] duration-300 ease-weighted active:scale-[0.98] ${
                              inBag
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400/50 dark:bg-emerald-950/50 dark:text-emerald-200'
                                : 'border-[#E2DACB] dark:border-[#C9A24D]/35 bg-[#FAF8F5] dark:bg-[#07152B] text-[#07152B] dark:text-[#F4DDA0] hover:bg-[#F2ECE0] dark:hover:bg-white/5'
                            }`}
                          >
                            {inBag ? <Check size={15} weight="bold" /> : <Bag size={15} />}
                            <span>{inBag ? t.catalog.addedToBagBtn : t.catalog.addToBagBtn}</span>
                          </button>

                          <a
                            href={waLink}
                            target="_blank"
                            rel="noreferrer"
                            className="button-xsm inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#07152B] dark:bg-[#C9A24D] px-3 py-2.5 text-[#F4DDA0] dark:text-[#07152B] hover:bg-[#0E2448] dark:hover:bg-[#D8B460] active:scale-[0.98] transition-[background-color,transform] duration-300 ease-weighted"
                          >
                            <WhatsappLogo size={16} weight="fill" />
                            <span>{t.catalog.inquireBtn}</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 4. MANDATORY WORD-BY-WORD TAGLINE REVEAL SECTION */}
        <TaglineRevealSection />

        {/* 5. WHY CHOOSE US + HOW ORDERING WORKS */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 bg-[#FAF8F5] dark:bg-[#061121]">
          <div className="mx-auto max-w-6xl space-y-12">
            <ScrollReveal className="rounded-3xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#0B1B33] p-6 sm:p-10 m3-card">
              <h2 className="heading-4 text-[#07152B] dark:text-[#F8F3E6]">
                {t.departments.benefitsHeading}
              </h2>
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                {t.departments.benefits.map((b) => (
                  <div key={b.title} className="flex items-start gap-3">
                    <CheckCircle
                      size={22}
                      weight="fill"
                      className="mt-0.5 shrink-0 text-[#9A7524] dark:text-[#C9A24D]"
                    />
                    <div>
                      <div className="body-1 text-[#07152B] dark:text-[#F3DDA1]">{b.title}</div>
                      <p className="body-6 mt-1 text-slate-600 dark:text-slate-300">{b.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            <div>
              <span className="caption-3 uppercase tracking-widest text-[#9A7524] dark:text-[#C9A24D]">
                {t.howItWorks.eyebrow}
              </span>
              <h2 className="heading-3 mt-2 text-[#07152B] dark:text-[#F8F3E6]">
                {t.howItWorks.heading}
              </h2>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                {t.howItWorks.steps.map((step, i) => (
                  <ScrollReveal key={step.stepLabel} delayMs={i * 80}>
                    <div className="h-full rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#0B1B33] p-6 m3-card">
                      <span className="caption-3 inline-block rounded-lg border border-[#E5D7B8] dark:border-[#C9A24D]/40 bg-[#FAF6EC] dark:bg-[#C9A24D]/10 px-2.5 py-1 text-[#8A681D] dark:text-[#E2C477]">
                        {step.stepLabel}
                      </span>
                      <h3 className="title-1 mt-4 text-[#07152B] dark:text-[#F3DDA1]">
                        {step.title}
                      </h3>
                      <p className="body-6 mt-2 text-slate-600 dark:text-slate-300">{step.desc}</p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. MATCHING REALISTIC BUSINESS CARD & PRINT STUDIO */}
        <section
          id="business-card"
          className="py-16 sm:py-24 px-4 sm:px-6 border-y border-[#EAE4D8] dark:border-[#C9A24D]/15 bg-white dark:bg-[#081529]"
        >
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <span className="caption-3 uppercase tracking-widest text-[#9A7524] dark:text-[#C9A24D]">
                  {t.cardStudio.eyebrow}
                </span>
                <h2 className="heading-2 mt-2 max-w-[680px] text-[#07152B] dark:text-[#F8F3E6]">
                  {t.cardStudio.heading}
                </h2>
                <p className="body-3 mt-3 max-w-[680px] text-slate-600 dark:text-slate-300">
                  {t.cardStudio.subheading}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStudioMode('both')}
                  className={`button-sm rounded-xl px-3.5 py-2 border transition-colors duration-300 ease-weighted ${
                    studioMode === 'both'
                      ? 'border-[#07152B] bg-[#07152B] text-[#F4DDA0] dark:border-[#C9A24D] dark:bg-[#C9A24D] dark:text-[#07152B]'
                      : 'border-[#E5DEC9] dark:border-[#C9A24D]/30 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {t.cardStudio.viewBothSides}
                </button>
                <button
                  type="button"
                  onClick={() => setStudioMode('3d')}
                  className={`button-sm rounded-xl px-3.5 py-2 border transition-colors duration-300 ease-weighted ${
                    studioMode === '3d'
                      ? 'border-[#07152B] bg-[#07152B] text-[#F4DDA0] dark:border-[#C9A24D] dark:bg-[#C9A24D] dark:text-[#07152B]'
                      : 'border-[#E5DEC9] dark:border-[#C9A24D]/30 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {t.cardStudio.viewInteractive3D}
                </button>
              </div>
            </div>

            {/* Live QR Website URL Input so the user can embed any Vercel/custom link before exporting */}
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/25 bg-[#FAF8F5] dark:bg-[#0B1B33] p-4">
              <label
                htmlFor="qr-website-url"
                className="body-4 inline-flex items-center gap-2 shrink-0 text-[#07152B] dark:text-[#F4DDA0]"
              >
                <LinkSimple size={18} className="text-[#9A7524] dark:text-[#C9A24D]" />
                <span>{t.cardStudio.customUrlLabel}:</span>
              </label>
              <input
                id="qr-website-url"
                type="url"
                dir="ltr"
                value={customQrUrl}
                onChange={(e) => setCustomQrUrl(e.target.value)}
                placeholder={t.cardStudio.customUrlPlaceholder}
                className="body-5 flex-1 rounded-xl border border-[#E2DACB] dark:border-[#C9A24D]/30 bg-white dark:bg-[#07152B] px-3.5 py-2 text-[#07152B] dark:text-[#F6E9C8] focus:border-[#07152B] dark:focus:border-[#C9A24D] focus:outline-none"
              />
            </div>

            {/* Studio Presentation Mat */}
            <div className="mt-6 rounded-3xl border border-[#1B2B44] bg-[#0A1322] p-6 sm:p-10 shadow-xl">
              {studioMode === 'both' ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                  <div>
                    <div className="caption-3 mb-3 text-[#CBB88A]">{t.cardStudio.frontLabel}</div>
                    <BusinessCardFront settings={settings} locale={locale} />
                  </div>
                  <div>
                    <div className="caption-3 mb-3 text-[#CBB88A]">{t.cardStudio.backLabel}</div>
                    <BusinessCardBack
                      settings={settings}
                      locale={locale}
                      websiteUrl={customQrUrl}
                    />
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-lg">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setStudioFlipped((prev) => !prev)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setStudioFlipped((prev) => !prev);
                      }
                    }}
                    className="perspective-card cursor-pointer focus:outline-none"
                  >
                    <div
                      className={`relative preserve-3d transition-transform duration-500 ease-weighted ${
                        studioFlipped ? 'rotate-y-180' : ''
                      }`}
                    >
                      <div className="backface-hidden">
                        <BusinessCardFront settings={settings} locale={locale} />
                      </div>
                      <div className="backface-hidden rotate-y-180 absolute inset-0">
                        <BusinessCardBack
                          settings={settings}
                          locale={locale}
                          websiteUrl={customQrUrl}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      onClick={() => setStudioFlipped((prev) => !prev)}
                      className="button-sm inline-flex items-center gap-2 rounded-xl border border-[#C9A24D]/45 px-4 py-2 text-[#F3DDA1]"
                    >
                      <ArrowsClockwise size={16} />
                      <span>{t.cardStudio.flipCard}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Action Bar */}
              <div className="mt-8 pt-6 border-t border-[#C9A24D]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[#CBB88A]">
                  <ShieldCheck size={18} className="shrink-0 text-[#C9A24D]" />
                  <span className="caption-2">{t.cardStudio.printNote}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadVCard}
                    className="button-sm inline-flex items-center gap-2 rounded-xl border border-[#C9A24D]/40 bg-[#0F1F3A] px-3.5 py-2 text-[#F3DDA1] hover:bg-[#172C50]"
                  >
                    <AddressBook size={18} />
                    <span>{t.cardStudio.saveVCard}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadBusinessCardPng('mockup', settings, locale, customQrUrl)}
                    className="button-sm inline-flex items-center gap-2 rounded-xl border border-[#C9A24D]/40 bg-[#0F1F3A] px-3.5 py-2 text-[#F3DDA1] hover:bg-[#172C50]"
                  >
                    <DownloadSimple size={18} />
                    <span>{t.cardStudio.downloadMockup}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="button-sm inline-flex items-center gap-2 rounded-xl bg-[#C9A24D] px-4 py-2 text-[#07152B] hover:bg-[#D8B460]"
                  >
                    <Printer size={18} />
                    <span>{t.cardStudio.printCards}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FAQ SECTION */}
        <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6 bg-[#FAF8F5] dark:bg-[#061121]">
          <div className="mx-auto max-w-4xl">
            <ScrollReveal>
              <span className="caption-3 uppercase tracking-widest text-[#9A7524] dark:text-[#C9A24D]">
                {t.faq.eyebrow}
              </span>
              <h2 className="heading-2 mt-2 max-w-[680px] text-[#07152B] dark:text-[#F8F3E6]">
                {t.faq.heading}
              </h2>
            </ScrollReveal>

            <div className="mt-10 space-y-3">
              {t.faq.items.map((item, index) => {
                const isOpen = openFaqIdx === index;
                return (
                  <div
                    key={item.q}
                    className="rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#0B1B33] overflow-hidden m3-card"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : index)}
                      className="flex w-full items-center justify-between gap-4 p-5 text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C9A24D]"
                    >
                      <span className="title-2 text-[#07152B] dark:text-[#F3DDA1]">{item.q}</span>
                      <CaretDown
                        size={20}
                        className={`shrink-0 text-[#9A7524] dark:text-[#C9A24D] transition-transform duration-500 ease-weighted ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen ? (
                      <div className="px-5 pb-5 pt-0">
                        <p className="body-3 text-slate-600 dark:text-slate-300">{item.a}</p>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. FINAL CTA */}
        <section
          id="contact"
          className="py-16 sm:py-24 px-4 sm:px-6 border-t border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-white dark:bg-[#081529]"
        >
          <div className="mx-auto max-w-5xl rounded-3xl border border-[#C9A24D]/45 bg-[#07152B] p-8 sm:p-12 text-center text-[#F6E9C8] shadow-xl">
            <AlhagLogo size={56} className="mx-auto mb-4" />
            <h2 className="heading-3 mx-auto max-w-[680px] text-[#F8E7B9]">
              {t.finalCta.heading}
            </h2>
            <p className="body-3 mx-auto mt-4 max-w-[640px] text-[#D8C9A3]">
              {t.finalCta.subheading}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href={buildWhatsappLink()}
                target="_blank"
                rel="noreferrer"
                className="button-md inline-flex items-center gap-2 rounded-xl bg-[#C9A24D] px-5 py-3 text-[#07152B] hover:bg-[#D8B460]"
              >
                <WhatsappLogo size={20} weight="fill" />
                <span>{t.finalCta.whatsappBtn}</span>
              </a>

              <a
                href={`tel:${settings.phone_primary}`}
                className="button-md inline-flex items-center gap-2 rounded-xl border border-[#C9A24D]/45 px-4 py-3 text-[#F3DDA1] hover:bg-white/5"
              >
                <Phone size={19} />
                <span dir="ltr" className="tabular-nums">
                  {settings.phone_primary}
                </span>
              </a>

              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="button-md inline-flex items-center gap-2 rounded-xl border border-[#C9A24D]/45 px-4 py-3 text-[#F3DDA1] hover:bg-white/5"
              >
                <FacebookLogo size={19} />
                <span>{t.finalCta.facebookBtn}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-[#F3EFE6] dark:bg-[#050D1A] px-4 sm:px-6 py-12">
        <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#07152B]">
              <AlhagLogo size={32} />
            </div>
            <div>
              <div className="title-2 text-[#07152B] dark:text-[#F3DDA1]">
                {isRtl ? settings.name_ar : settings.name_en}
              </div>
              <div className="caption-2 text-slate-600 dark:text-[#CBB88A]">
                {isRtl ? settings.subtitle_ar : settings.subtitle_en}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-700 dark:text-[#E2D3AD]">
              <MapPin size={17} className="shrink-0 text-[#9A7524] dark:text-[#C9A24D]" />
              <span className="body-5">
                {t.footer.addressLabel}: {isRtl ? settings.address_ar : settings.address_en}
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 dark:text-[#E2D3AD]">
              <Clock size={17} className="shrink-0 text-[#9A7524] dark:text-[#C9A24D]" />
              <span className="body-5">
                {t.footer.hoursLabel}:{' '}
                {isRtl ? settings.working_hours_ar : settings.working_hours_en}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="body-4 text-[#07152B] dark:text-[#F3DDA1]">{t.footer.phonesLabel}</div>
            <div className="flex flex-wrap items-center gap-3 tabular-nums" dir="ltr">
              <a
                href={`tel:${settings.phone_primary}`}
                className="body-5 text-slate-700 dark:text-[#E2D3AD] hover:underline"
              >
                {settings.phone_primary}
              </a>
              {settings.phone_secondary ? (
                <>
                  <span className="text-[#C9A24D]">•</span>
                  <a
                    href={`tel:${settings.phone_secondary}`}
                    className="body-5 text-slate-700 dark:text-[#E2D3AD] hover:underline"
                  >
                    {settings.phone_secondary}
                  </a>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl mt-8 pt-6 border-t border-[#E2DACB] dark:border-[#C9A24D]/15 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="caption-2 text-slate-600 dark:text-slate-400">
            © {new Date().getFullYear()} {t.footer.rights}
          </span>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="caption-2 text-slate-600 dark:text-slate-400 hover:text-[#07152B] dark:hover:text-[#F3DDA1]"
            >
              {t.footer.privacy}
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="caption-2 text-slate-600 dark:text-slate-400 hover:text-[#07152B] dark:hover:text-[#F3DDA1]"
            >
              {t.footer.terms}
            </button>
            <Link
              to="/admin"
              className="caption-2 text-slate-600 dark:text-slate-400 hover:text-[#07152B] dark:hover:text-[#F3DDA1]"
            >
              {t.footer.adminLink}
            </Link>
          </div>
        </div>
      </footer>

      {/* QUICK VIEW PRODUCT MODAL */}
      {quickViewProduct ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setQuickViewProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full overflow-hidden rounded-3xl border border-[#EAE4D8] dark:border-[#C9A24D]/30 bg-white dark:bg-[#0B1B33] shadow-2xl grid grid-cols-1 md:grid-cols-2"
          >
            <div className="aspect-square md:aspect-auto bg-[#F2EFE8] dark:bg-[#07152B]">
              <img
                src={quickViewProduct.image_url}
                alt={isRtl ? quickViewProduct.title_ar : quickViewProduct.title_en}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="caption-3 text-[#9A7524] dark:text-[#C9A24D]">
                    {quickViewProduct.category
                      ? isRtl
                        ? quickViewProduct.category.name_ar
                        : quickViewProduct.category.name_en
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(null)}
                    aria-label={t.footer.closeModal}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                  >
                    <X size={18} />
                  </button>
                </div>

                <h3 className="heading-5 mt-2 text-[#07152B] dark:text-[#F6E9C8]">
                  {isRtl ? quickViewProduct.title_ar : quickViewProduct.title_en}
                </h3>

                <p className="body-5 mt-3 text-slate-600 dark:text-slate-300">
                  {isRtl ? quickViewProduct.description_ar : quickViewProduct.description_en}
                </p>

                {quickViewProduct.sizes_ar || quickViewProduct.sizes_en ? (
                  <div className="caption-3 mt-4 inline-block rounded-lg border border-[#EAE4D8] dark:border-[#C9A24D]/25 bg-[#FAF8F5] dark:bg-[#07152B] px-3 py-1.5 text-slate-700 dark:text-[#DFCFA8]">
                    {isRtl ? quickViewProduct.sizes_ar : quickViewProduct.sizes_en}
                  </div>
                ) : null}
              </div>

              <div className="mt-6 pt-4 border-t border-[#F0ECE2] dark:border-[#C9A24D]/15 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addToBag(quickViewProduct);
                    setQuickViewProduct(null);
                    setBagOpen(true);
                  }}
                  className="button-sm inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#07152B] dark:border-[#C9A24D]/50 px-4 py-2.5 text-[#07152B] dark:text-[#F4DDA0] hover:bg-[#FAF8F5] dark:hover:bg-white/5"
                >
                  <Bag size={18} />
                  <span>{t.catalog.addToBagBtn}</span>
                </button>

                <a
                  href={buildWhatsappLink(
                    `${t.catalog.whatsappPrefillPrefix} ${
                      isRtl ? quickViewProduct.title_ar : quickViewProduct.title_en
                    }`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="button-sm inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#07152B] dark:bg-[#C9A24D] px-4 py-2.5 text-[#F4DDA0] dark:text-[#07152B]"
                >
                  <WhatsappLogo size={18} weight="fill" />
                  <span>{t.catalog.inquireBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* SLIDE-OVER WHATSAPP INQUIRY BAG DRAWER */}
      {bagOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setBagOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white dark:bg-[#0B1B33] p-6 shadow-2xl border-s border-[#EAE4D8] dark:border-[#C9A24D]/25"
          >
            <div className="flex items-center justify-between border-b border-[#EAE4D8] dark:border-[#C9A24D]/20 pb-4">
              <div className="flex items-center gap-2">
                <Bag size={22} weight="duotone" className="text-[#9A7524] dark:text-[#C9A24D]" />
                <h3 className="title-1 text-[#07152B] dark:text-[#F4DDA0]">{t.catalog.bagTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label={t.footer.closeModal}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {bagItems.length === 0 ? (
                <div className="py-16 text-center">
                  <Bag size={40} className="mx-auto text-slate-300 dark:text-slate-600" />
                  <h4 className="title-2 mt-4 text-[#07152B] dark:text-[#F4DDA0]">
                    {t.catalog.bagEmptyTitle}
                  </h4>
                  <p className="body-6 mt-2 text-slate-500 dark:text-slate-400">
                    {t.catalog.bagEmptyDesc}
                  </p>
                </div>
              ) : (
                bagItems.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/20 bg-[#FAF8F5] dark:bg-[#07152B] p-2.5"
                  >
                    <img
                      src={item.product.image_url}
                      alt={isRtl ? item.product.title_ar : item.product.title_en}
                      className="h-16 w-16 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="body-4 text-[#07152B] dark:text-[#F6E9C8] truncate">
                        {isRtl ? item.product.title_ar : item.product.title_en}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.product.id, -1)}
                          className="rounded-md border border-[#E2DACB] dark:border-[#C9A24D]/30 p-1 text-slate-700 dark:text-slate-200"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="body-4 tabular-nums w-5 text-center">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.product.id, 1)}
                          className="rounded-md border border-[#E2DACB] dark:border-[#C9A24D]/30 p-1 text-slate-700 dark:text-slate-200"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromBag(item.product.id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {bagItems.length > 0 ? (
              <div className="border-t border-[#EAE4D8] dark:border-[#C9A24D]/20 pt-4 space-y-3">
                <div>
                  <label className="caption-3 block text-slate-700 dark:text-slate-300">
                    {t.catalog.bagNoteLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={bagNote}
                    onChange={(e) => setBagNote(e.target.value)}
                    placeholder={t.catalog.bagNotePlaceholder}
                    className="body-6 mt-1.5 w-full rounded-xl border border-[#E2DACB] dark:border-[#C9A24D]/30 bg-[#FAF8F5] dark:bg-[#07152B] p-2.5 text-[#07152B] dark:text-[#F6E9C8]"
                  />
                </div>

                <a
                  href={buildBagWhatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="button-md inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#07152B] dark:bg-[#C9A24D] px-4 py-3 text-[#F4DDA0] dark:text-[#07152B]"
                >
                  <WhatsappLogo size={20} weight="fill" />
                  <span>{t.catalog.bagSendWhatsapp}</span>
                </a>

                <button
                  type="button"
                  onClick={() => setBagItems([])}
                  className="caption-3 block w-full text-center text-slate-500 hover:text-red-600"
                >
                  {t.catalog.bagClear}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* LEGAL MODAL */}
      {legalModal ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <div className="max-w-lg w-full rounded-2xl border border-[#EAE4D8] dark:border-[#C9A24D]/30 bg-white dark:bg-[#0B1B33] p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h3 className="title-1 text-[#07152B] dark:text-[#F3DDA1]">
                {legalModal === 'privacy' ? t.footer.privacy : t.footer.terms}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label={t.footer.closeModal}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>
            <p className="body-3 mt-4 text-slate-600 dark:text-slate-300">
              {legalModal === 'privacy' ? t.footer.privacyContent : t.footer.termsContent}
            </p>
            <div className="mt-6 text-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="button-sm rounded-xl bg-[#07152B] dark:bg-[#C9A24D] px-4 py-2 text-[#F4DDA0] dark:text-[#07152B]"
              >
                {t.footer.closeModal}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Exact 90mm x 55mm Print Sheet */}
      <div id="printable-business-cards" className="hidden">
        <div className="print-card-exact">
          <BusinessCardFront settings={settings} locale={locale} />
        </div>
        <div className="print-card-exact">
          <BusinessCardBack settings={settings} locale={locale} websiteUrl={customQrUrl} />
        </div>
      </div>
    </div>
  );
};
