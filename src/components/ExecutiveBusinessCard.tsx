import React, { useEffect, useId, useState } from 'react';
import QRCode from 'qrcode';
import {
  FacebookLogo,
  Globe,
  MapPin,
  Phone,
  WhatsappLogo,
} from '@phosphor-icons/react';
import { AlhagLogo } from './AlhagLogo';
import type { Locale, StoreSetting } from '../types/store';
import { translations } from '../i18n/translations';

interface CardFaceProps {
  settings: StoreSetting;
  locale: Locale;
  websiteUrl?: string;
  className?: string;
}

function formatEgyptianPhone(phone: string): string {
  const digits = phone.replace(/\s+/g, '');
  if (digits.length === 11) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

/**
 * Faithful luxury-print evolution of the user's uploaded Al-Hag business card:
 * Preserves the iconic swept metallic gold foil corner ribbons, delicate Islamic geometric
 * lattice tucked in the corners, Royal Navy silk-matte stock, and balanced Front/Back layout —
 * elevated with tactile 600gsm cotton paper micro-grain, clean executive proportions,
 * real Badahl/Sumusta/Beni Suef data, and genuine scannable QR codes.
 */
const OriginalSignatureArtwork: React.FC<{ uid: string; variant: 'front' | 'back' }> = ({
  uid,
  variant,
}) => {
  const foilA = `foil_a_${uid}`;
  const foilB = `foil_b_${uid}`;
  const latticeId = `lattice_${uid}`;
  const grainId = `grain_${uid}`;

  return (
    <>
      {/* Subtle 600gsm matte navy silk cardstock micro-texture */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.065] mix-blend-overlay"
        aria-hidden="true"
      >
        <filter id={grainId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      {/* Signature Corner Curved Gold Ribbons + Geometric Islamic Lattice (Faithful to User's Card) */}
      <svg
        viewBox="0 0 900 550"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={foilA} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F4DE9A" />
            <stop offset="35%" stopColor="#D6B15B" />
            <stop offset="70%" stopColor="#E9CE83" />
            <stop offset="100%" stopColor="#9C7526" />
          </linearGradient>
          <linearGradient id={foilB} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E8CD82" />
            <stop offset="50%" stopColor="#BC933B" />
            <stop offset="100%" stopColor="#85611B" />
          </linearGradient>
          <pattern id={latticeId} width="38" height="38" patternUnits="userSpaceOnUse">
            <path
              d="M19 0 L38 19 L19 38 L0 19 Z M19 6 L32 19 L19 32 L6 19 Z"
              fill="none"
              stroke="#D4AE56"
              strokeWidth="0.9"
              opacity="0.34"
            />
            <circle cx="19" cy="19" r="3.2" fill="none" stroke="#D4AE56" strokeWidth="0.7" opacity="0.3" />
          </pattern>
        </defs>

        {/* Top-Left Geometric Lattice Corner Fill */}
        <path d="M0 0 L225 0 C155 115 95 205 0 285 Z" fill={`url(#${latticeId})`} />

        {/* Top-Left Swept Gold Foil Ribbon (Matching Original Card) */}
        <path
          d="M195 0 L240 0 C165 130 98 225 0 308 L0 262 C88 188 145 102 195 0 Z"
          fill={`url(#${foilA})`}
        />
        <path
          d="M240 0 L254 0 C176 138 104 238 0 326 L0 314 C100 228 168 132 240 0 Z"
          fill={`url(#${foilB})`}
          opacity="0.72"
        />

        {variant === 'front' ? (
          <>
            {/* Bottom-Right Geometric Lattice Corner Fill */}
            <path d="M900 550 L675 550 C745 435 805 345 900 265 Z" fill={`url(#${latticeId})`} />

            {/* Bottom-Right Swept Gold Foil Ribbon */}
            <path
              d="M705 550 L660 550 C735 420 802 325 900 242 L900 288 C812 362 755 448 705 550 Z"
              fill={`url(#${foilA})`}
            />
            <path
              d="M660 550 L646 550 C724 412 796 312 900 224 L900 236 C800 322 732 418 660 550 Z"
              fill={`url(#${foilB})`}
              opacity="0.72"
            />
          </>
        ) : (
          <>
            {/* Back-Face Refined Bottom-Left & Bottom-Right Swept Gold Accents (Clean, No Cartoon Cart) */}
            <path
              d="M0 405 C78 462 152 508 242 550 L175 550 C102 516 48 480 0 442 Z"
              fill={`url(#${foilA})`}
              opacity="0.88"
            />
            <path
              d="M0 448 C58 488 112 522 178 550 L0 550 Z"
              fill={`url(#${foilB})`}
              opacity="0.28"
            />
            <path
              d="M900 412 C830 468 752 512 662 550 L724 550 C796 518 852 484 900 448 Z"
              fill={`url(#${foilA})`}
              opacity="0.88"
            />
          </>
        )}

        {/* Fine Hairline Inner Print Safety Border */}
        <rect
          x="14"
          y="14"
          width="872"
          height="522"
          rx="8"
          fill="none"
          stroke="#D4AE56"
          strokeWidth="1"
          opacity="0.28"
        />
      </svg>
    </>
  );
};

export const BusinessCardFront: React.FC<CardFaceProps> = ({ settings, locale, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const t = translations[locale];
  const isAr = locale === 'ar';

  const subtitle = isAr ? settings.subtitle_ar : settings.subtitle_en;
  const slogan = isAr ? settings.slogan_ar : settings.slogan_en;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`relative aspect-[90/55] w-full overflow-hidden rounded-lg bg-[#051226] text-[#F5E5B8] shadow-[0_18px_45px_rgba(3,9,20,0.45)] ring-1 ring-[#C9A24D]/45 select-none ${className}`}
    >
      <OriginalSignatureArtwork uid={`front_${uid}`} variant="front" />

      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-[12%] py-[6%] text-center">
        <AlhagLogo size={58} className="mb-1 drop-shadow-[0_3px_8px_rgba(0,0,0,0.5)]" />

        <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#E6C97D]">
          {t.cardStudio.cardCenterPrefix}
        </span>

        <h3 className="mt-0.5 text-2xl sm:text-3xl md:text-[32px] font-bold leading-tight text-[#F6DF9F] drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]">
          {isAr ? 'الحاج عبد الرحيم' : 'Al Hag Abdelrahim'}
        </h3>

        <p className="mt-1 text-[10.5px] sm:text-xs font-medium text-[#DCC999]">
          {subtitle}
        </p>

        {/* Gold Hairline Diamond Divider (matching uploaded card) */}
        <div className="my-2.5 flex w-3/4 max-w-[260px] items-center gap-2.5">
          <span className="h-[1.2px] flex-1 bg-[#D6B15B]/75" />
          <span className="h-2 w-2 rotate-45 bg-[#F2D990]" />
          <span className="h-[1.2px] flex-1 bg-[#D6B15B]/75" />
        </div>

        <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#EBD088]">
          {slogan}
        </p>
      </div>
    </div>
  );
};

export const BusinessCardBack: React.FC<CardFaceProps> = ({
  settings,
  locale,
  websiteUrl,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const t = translations[locale];
  const isAr = locale === 'ar';

  const [siteQrDataUrl, setSiteQrDataUrl] = useState<string>('');
  const [fbQrDataUrl, setFbQrDataUrl] = useState<string>('');

  const resolvedWebsiteUrl =
    websiteUrl && websiteUrl.trim().length > 0
      ? websiteUrl.trim()
      : typeof window !== 'undefined'
        ? window.location.origin
        : settings.facebook_url;

  useEffect(() => {
    let active = true;
    const qrOpts = {
      errorCorrectionLevel: 'M' as const,
      margin: 1,
      width: 240,
      color: {
        dark: '#051226',
        light: '#FFFDF7',
      },
    };

    Promise.all([
      QRCode.toDataURL(resolvedWebsiteUrl, qrOpts),
      QRCode.toDataURL(settings.facebook_url, qrOpts),
    ]).then(([siteQr, fbQr]) => {
      if (active) {
        setSiteQrDataUrl(siteQr);
        setFbQrDataUrl(fbQr);
      }
    });

    return () => {
      active = false;
    };
  }, [resolvedWebsiteUrl, settings.facebook_url]);

  const title = isAr ? settings.name_ar : settings.name_en;
  const address = isAr ? settings.address_ar : settings.address_en;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`relative aspect-[90/55] w-full overflow-hidden rounded-lg bg-[#051226] text-[#F5E5B8] shadow-[0_18px_45px_rgba(3,9,20,0.45)] ring-1 ring-[#C9A24D]/45 select-none ${className}`}
    >
      <OriginalSignatureArtwork uid={`back_${uid}`} variant="back" />

      <div className="relative z-10 flex h-full w-full flex-col justify-between px-[8%] py-[5.5%]">
        {/* Top Centered Brand Title + Diamond Rule (Matching Uploaded Card Back) */}
        <div className="text-center">
          <div className="text-sm sm:text-base font-bold text-[#F5DE9D]">{title}</div>
          <div className="mx-auto mt-1 flex w-3/5 max-w-[260px] items-center gap-2">
            <span className="h-[1px] flex-1 bg-[#D6B15B]/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#F2D990]" />
            <span className="h-[1px] flex-1 bg-[#D6B15B]/60" />
          </div>
        </div>

        {/* Middle Two-Column Grid: Contact Info (Right) | Vertical Gold Rule | Dual QR Codes (Left) */}
        <div className="my-auto grid grid-cols-12 items-center gap-3 py-1">
          {/* Contact Details Column */}
          <div className="col-span-6 space-y-1.5 sm:space-y-2">
            <div className="flex items-start gap-2">
              <MapPin size={14} weight="fill" className="mt-0.5 shrink-0 text-[#E5C675]" />
              <div className="text-[10px] sm:text-[11px] leading-snug text-[#F2E5C4]">
                <span className="font-semibold text-[#E8CB7D]">{t.cardStudio.cardAddressTitle}: </span>
                <span>{address}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Phone size={14} weight="fill" className="shrink-0 text-[#E5C675]" />
              <span dir="ltr" className="tabular-nums text-[11px] sm:text-xs font-semibold tracking-wide text-[#FAF0D7]">
                {formatEgyptianPhone(settings.phone_primary)}
              </span>
            </div>

            {settings.phone_secondary ? (
              <div className="flex items-center gap-2">
                <Phone size={14} weight="fill" className="shrink-0 text-[#E5C675]" />
                <span dir="ltr" className="tabular-nums text-[11px] sm:text-xs font-semibold tracking-wide text-[#FAF0D7]">
                  {formatEgyptianPhone(settings.phone_secondary)}
                </span>
              </div>
            ) : null}

            <div className="flex items-center gap-2">
              <WhatsappLogo size={14} weight="fill" className="shrink-0 text-[#E5C675]" />
              <div className="flex items-center gap-1.5 text-[10.5px] sm:text-xs">
                <span className="font-medium text-[#DEC78E]">{t.cardStudio.cardWhatsappTitle}:</span>
                <span dir="ltr" className="tabular-nums font-semibold tracking-wide text-[#FAF0D7]">
                  {formatEgyptianPhone(settings.phone_primary)}
                </span>
              </div>
            </div>
          </div>

          {/* Dual Real Scannable QR Codes (Matching Uploaded Card Back Placement) */}
          <div className="col-span-6 flex items-center justify-center gap-2.5 sm:gap-3.5 border-s border-[#D4AE56]/45 ps-2.5 sm:ps-3">
            <div className="flex flex-col items-center">
              <div className="rounded-[6px] border border-[#E2C273] bg-[#FFFDF7] p-1 shadow-sm">
                {siteQrDataUrl ? (
                  <img
                    src={siteQrDataUrl}
                    alt={t.cardStudio.cardWebsiteQr}
                    className="h-14 w-14 sm:h-16 sm:w-16 md:h-[70px] md:w-[70px] object-contain"
                  />
                ) : (
                  <div className="h-14 w-14 sm:h-16 sm:w-16 bg-[#FFFDF7]" />
                )}
              </div>
              <span className="mt-1.5 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#D4AE56]/70 bg-[#D4AE56]/15 px-2 py-0.5 text-[8px] sm:text-[9px] font-semibold text-[#F4DDA0]">
                <Globe size={9} />
                {t.cardStudio.cardWebsiteQr}
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div className="rounded-[6px] border border-[#E2C273] bg-[#FFFDF7] p-1 shadow-sm">
                {fbQrDataUrl ? (
                  <img
                    src={fbQrDataUrl}
                    alt={t.cardStudio.cardFacebookQr}
                    className="h-14 w-14 sm:h-16 sm:w-16 md:h-[70px] md:w-[70px] object-contain"
                  />
                ) : (
                  <div className="h-14 w-14 sm:h-16 sm:w-16 bg-[#FFFDF7]" />
                )}
              </div>
              <span className="mt-1.5 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#D4AE56]/70 bg-[#D4AE56]/15 px-2 py-0.5 text-[8px] sm:text-[9px] font-semibold text-[#F4DDA0]">
                <FacebookLogo size={9} />
                {t.cardStudio.cardFacebookQr}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Tagline matching original card */}
        <div className="flex items-center justify-center gap-2.5 text-[9.5px] sm:text-[10.5px] font-medium text-[#E5C97D]">
          <span className="h-[1px] w-10 sm:w-14 bg-[#D4AE56]/55" />
          <span>{isAr ? 'تابع أحدث المنتجات والعروض' : 'Explore Latest Arrivals & Offers'}</span>
          <span className="h-[1px] w-10 sm:w-14 bg-[#D4AE56]/55" />
        </div>
      </div>
    </div>
  );
};
