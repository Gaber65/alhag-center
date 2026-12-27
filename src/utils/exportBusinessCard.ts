import QRCode from 'qrcode';
import type { Locale, StoreSetting } from '../types/store';

function formatPhone(phone: string): string {
  const digits = phone.replace(/\s+/g, '');
  if (digits.length === 11) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawMatchingRibbonBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: 'front' | 'back'
) {
  ctx.save();
  drawRoundedRect(ctx, 0, 0, w, h, 28);
  ctx.clip();

  // Deep Royal Navy Silk-Matte Cardstock
  ctx.fillStyle = '#051226';
  ctx.fillRect(0, 0, w, h);

  // Subtle cotton paper grain
  ctx.fillStyle = 'rgba(255, 244, 214, 0.018)';
  for (let i = 0; i < 4500; i += 1) {
    const px = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * w;
    const py = Math.abs((Math.sin(i * 78.233) * 29432.1234) % 1) * h;
    ctx.fillRect(px, py, 2, 2);
  }

  const sx = w / 900;
  const sy = h / 550;

  const goldFoil = ctx.createLinearGradient(0, 0, w, h);
  goldFoil.addColorStop(0, '#F4DE9A');
  goldFoil.addColorStop(0.35, '#D6B15B');
  goldFoil.addColorStop(0.7, '#E9CE83');
  goldFoil.addColorStop(1, '#9C7526');

  // Top-left curved gold ribbon matching user's uploaded card
  ctx.fillStyle = goldFoil;
  ctx.beginPath();
  ctx.moveTo(195 * sx, 0);
  ctx.lineTo(240 * sx, 0);
  ctx.bezierCurveTo(165 * sx, 130 * sy, 98 * sx, 225 * sy, 0, 308 * sy);
  ctx.lineTo(0, 262 * sy);
  ctx.bezierCurveTo(88 * sx, 188 * sy, 145 * sx, 102 * sy, 195 * sx, 0);
  ctx.closePath();
  ctx.fill();

  if (variant === 'front') {
    // Bottom-right curved gold ribbon
    ctx.beginPath();
    ctx.moveTo(705 * sx, h);
    ctx.lineTo(660 * sx, h);
    ctx.bezierCurveTo(735 * sx, 420 * sy, 802 * sx, 325 * sy, w, 242 * sy);
    ctx.lineTo(w, 288 * sy);
    ctx.bezierCurveTo(812 * sx, 362 * sy, 755 * sx, 448 * sy, 705 * sx, h);
    ctx.closePath();
    ctx.fill();
  } else {
    // Back bottom-left and bottom-right subtle gold sweeps
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(0, 405 * sy);
    ctx.bezierCurveTo(78 * sx, 462 * sy, 152 * sx, 508 * sy, 242 * sx, h);
    ctx.lineTo(175 * sx, h);
    ctx.bezierCurveTo(102 * sx, 516 * sy, 48 * sx, 480 * sy, 0, 442 * sy);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, 412 * sy);
    ctx.bezierCurveTo(830 * sx, 468 * sy, 752 * sx, 512 * sy, 662 * sx, h);
    ctx.lineTo(724 * sx, h);
    ctx.bezierCurveTo(796 * sx, 518 * sy, 852 * sx, 484 * sy, w, 448 * sy);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Hairline inner safety border
  ctx.strokeStyle = 'rgba(212, 174, 86, 0.3)';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, 32, 32, w - 64, h - 64, 18);
  ctx.stroke();

  ctx.restore();
}

function drawAlhagEmblem(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  topY: number,
  scale: number
) {
  ctx.save();
  ctx.translate(centerX - 48 * scale, topY);
  ctx.scale(scale, scale);

  const foil = ctx.createLinearGradient(14, 8, 80, 76);
  foil.addColorStop(0, '#F2DC96');
  foil.addColorStop(0.5, '#D1AA52');
  foil.addColorStop(1, '#A37B2A');

  ctx.strokeStyle = foil;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(36.5, 31);
  ctx.lineTo(36.5, 21.5);
  ctx.arc(48, 21.5, 11.5, Math.PI, 0, false);
  ctx.lineTo(59.5, 31);
  ctx.stroke();

  ctx.fillStyle = foil;
  ctx.beginPath();
  ctx.moveTo(26.5, 27.5);
  ctx.lineTo(69.5, 27.5);
  ctx.lineTo(73.2, 63.5);
  ctx.lineTo(22.8, 63.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#051226';
  ctx.beginPath();
  ctx.arc(36.5, 34.5, 3, 0, Math.PI * 2);
  ctx.arc(59.5, 34.5, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#051226';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(12, 56);
  ctx.quadraticCurveTo(46, 68, 83, 45.5);
  ctx.stroke();

  ctx.strokeStyle = '#F2DC96';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(11, 55.5);
  ctx.quadraticCurveTo(46, 67.5, 84, 45);
  ctx.stroke();

  ctx.restore();
}

export async function renderFrontCardCanvas(
  settings: StoreSetting,
  locale: Locale
): Promise<HTMLCanvasElement> {
  if (document.fonts) await document.fonts.ready;
  const w = 2126;
  const h = 1300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawMatchingRibbonBase(ctx, w, h, 'front');
  drawAlhagEmblem(ctx, w / 2, 225, 3.35);

  const isAr = locale === 'ar';
  ctx.textAlign = 'center';

  ctx.fillStyle = '#E6C97D';
  ctx.font = '600 46px Cairo, Manrope, sans-serif';
  ctx.fillText(isAr ? 'سنتر' : 'CENTER', w / 2, 565);

  ctx.fillStyle = '#F6DF9F';
  ctx.font = '700 124px Cairo, Manrope, sans-serif';
  ctx.fillText(isAr ? 'الحاج عبد الرحيم' : 'Al Hag Abdelrahim', w / 2, 710);

  ctx.fillStyle = '#DCC999';
  ctx.font = '500 44px Cairo, Manrope, sans-serif';
  ctx.fillText(isAr ? settings.subtitle_ar : settings.subtitle_en, w / 2, 800);

  ctx.strokeStyle = 'rgba(214, 177, 91, 0.72)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 420, 885);
  ctx.lineTo(w / 2 - 28, 885);
  ctx.moveTo(w / 2 + 28, 885);
  ctx.lineTo(w / 2 + 420, 885);
  ctx.stroke();

  ctx.save();
  ctx.translate(w / 2, 885);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#F2D990';
  ctx.fillRect(-11, -11, 22, 22);
  ctx.restore();

  ctx.fillStyle = '#EBD088';
  ctx.font = '600 46px Cairo, Manrope, sans-serif';
  ctx.fillText(isAr ? settings.slogan_ar : settings.slogan_en, w / 2, 985);

  return canvas;
}

export async function renderBackCardCanvas(
  settings: StoreSetting,
  locale: Locale,
  websiteUrl?: string
): Promise<HTMLCanvasElement> {
  if (document.fonts) await document.fonts.ready;
  const w = 2126;
  const h = 1300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawMatchingRibbonBase(ctx, w, h, 'back');

  const isAr = locale === 'ar';
  const resolvedUrl =
    websiteUrl && websiteUrl.trim().length > 0
      ? websiteUrl.trim()
      : typeof window !== 'undefined'
        ? window.location.origin
        : settings.facebook_url;

  const qrOpts = {
    errorCorrectionLevel: 'M' as const,
    margin: 1,
    width: 360,
    color: { dark: '#051226', light: '#FFFDF7' },
  };
  const [siteQrUrl, fbQrUrl] = await Promise.all([
    QRCode.toDataURL(resolvedUrl, qrOpts),
    QRCode.toDataURL(settings.facebook_url, qrOpts),
  ]);

  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.src = src;
    });

  const [siteQrImg, fbQrImg] = await Promise.all([loadImg(siteQrUrl), loadImg(fbQrUrl)]);

  // Top Centered Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5DE9D';
  ctx.font = '700 68px Cairo, Manrope, sans-serif';
  ctx.fillText(isAr ? settings.name_ar : settings.name_en, w / 2, 185);

  ctx.strokeStyle = 'rgba(214, 177, 91, 0.65)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 440, 235);
  ctx.lineTo(w / 2 - 22, 235);
  ctx.moveTo(w / 2 + 22, 235);
  ctx.lineTo(w / 2 + 440, 235);
  ctx.stroke();

  // Contact Details (Right side)
  const rightX = w - 180;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#E8CB7D';
  ctx.font = '600 40px Cairo, Manrope, sans-serif';
  ctx.fillText(
    `${isAr ? 'العنوان:' : 'Address:'} ${isAr ? settings.address_ar : settings.address_en}`,
    rightX,
    420
  );

  ctx.fillStyle = '#FAF0D7';
  ctx.font = '600 48px Manrope, Cairo, sans-serif';
  ctx.fillText(formatPhone(settings.phone_primary), rightX, 545);

  if (settings.phone_secondary) {
    ctx.fillText(formatPhone(settings.phone_secondary), rightX, 665);
  }

  ctx.fillStyle = '#F2E5C4';
  ctx.font = '600 46px Cairo, Manrope, sans-serif';
  ctx.fillText(
    `${isAr ? 'واتساب:' : 'WhatsApp:'} ${formatPhone(settings.phone_primary)}`,
    rightX,
    785
  );

  // Center Vertical Gold Divider
  ctx.strokeStyle = 'rgba(212, 174, 86, 0.48)';
  ctx.beginPath();
  ctx.moveTo(1030, 320);
  ctx.lineTo(1030, 930);
  ctx.stroke();

  // Dual Real Scannable QR Codes (Left side)
  const qrSize = 330;
  const boxY = 365;
  const boxes = [
    { x: 590, img: siteQrImg, label: isAr ? 'موقعنا الإلكتروني' : 'Official Website' },
    { x: 185, img: fbQrImg, label: isAr ? 'صفحتنا على فيسبوك' : 'Facebook Page' },
  ];

  boxes.forEach((b) => {
    ctx.fillStyle = '#FFFDF7';
    drawRoundedRect(ctx, b.x, boxY, qrSize + 28, qrSize + 28, 18);
    ctx.fill();
    ctx.strokeStyle = '#E2C273';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.drawImage(b.img, b.x + 14, boxY + 14, qrSize, qrSize);

    // Refined gold pill caption
    const pillW = qrSize + 28;
    const pillY = boxY + qrSize + 52;
    ctx.fillStyle = 'rgba(212, 174, 86, 0.16)';
    drawRoundedRect(ctx, b.x, pillY, pillW, 64, 32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 174, 86, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F4DDA0';
    ctx.font = '600 32px Cairo, Manrope, sans-serif';
    ctx.fillText(b.label, b.x + pillW / 2, pillY + 43);
  });

  // Bottom line matching user's uploaded card
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E5C97D';
  ctx.font = '600 38px Cairo, Manrope, sans-serif';
  ctx.fillText(isAr ? 'تابع أحدث المنتجات والعروض' : 'Explore Latest Arrivals & Offers', w / 2, 1135);

  return canvas;
}

export async function downloadBusinessCardPng(
  mode: 'front' | 'back' | 'mockup',
  settings: StoreSetting,
  locale: Locale,
  websiteUrl?: string
): Promise<void> {
  if (mode === 'front' || mode === 'back') {
    const c =
      mode === 'front'
        ? await renderFrontCardCanvas(settings, locale)
        : await renderBackCardCanvas(settings, locale, websiteUrl);
    triggerDownload(c, `alhag-business-card-${mode}-600dpi.png`);
    return;
  }

  const [front, back] = await Promise.all([
    renderFrontCardCanvas(settings, locale),
    renderBackCardCanvas(settings, locale, websiteUrl),
  ]);

  const mw = 2600;
  const mh = 3100;
  const studio = document.createElement('canvas');
  studio.width = mw;
  studio.height = mh;
  const ctx = studio.getContext('2d')!;

  ctx.fillStyle = '#11151D';
  ctx.fillRect(0, 0, mw, mh);

  const cardW = 2040;
  const cardH = 1248;
  const x = (mw - cardW) / 2;

  const drawWithEdge = (cardCanvas: HTMLCanvasElement, y: number) => {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 65;
    ctx.shadowOffsetY = 26;
    ctx.fillStyle = '#9D792B';
    drawRoundedRect(ctx, x - 3, y + 5, cardW + 6, cardH + 4, 28);
    ctx.fill();
    ctx.drawImage(cardCanvas, x, y, cardW, cardH);
    ctx.restore();
  };

  drawWithEdge(front, 210);
  drawWithEdge(back, 1630);

  triggerDownload(studio, 'alhag-business-card-studio-mockup.png');
}

function triggerDownload(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
