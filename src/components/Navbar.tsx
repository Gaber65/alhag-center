import React, { useEffect, useState } from 'react';
import {
  Bag,
  Clock,
  Globe,
  MapPin,
  Moon,
  Phone,
  Sun,
  WhatsappLogo,
} from '@phosphor-icons/react';
import { AlhagLogo } from './AlhagLogo';
import { useApp } from '../context/AppContext';
import type { StoreSetting } from '../types/store';

interface NavbarProps {
  settings: StoreSetting | null;
  bagCount: number;
  onOpenBag: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ settings, bagCount, onOpenBag }) => {
  const { t, theme, toggleTheme, toggleLocale, isRtl } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  const navItems = [
    { id: 'hero', label: t.nav.home },
    { id: 'departments', label: t.nav.departments },
    { id: 'catalog', label: t.nav.catalog },
    { id: 'business-card', label: t.nav.businessCard },
    { id: 'faq', label: t.nav.faq },
    { id: 'contact', label: t.nav.contact },
  ];

  useEffect(() => {
    const ids = ['hero', 'departments', 'catalog', 'business-card', 'faq', 'contact'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const whatsappHref = `https://wa.me/${settings?.whatsapp || '201002606591'}`;
  const address = settings ? (isRtl ? settings.address_ar : settings.address_en) : t.hero.locationBadge;
  const hours = settings ? (isRtl ? settings.working_hours_ar : settings.working_hours_en) : '';

  return (
    <>
      {/* Top Executive Storefront Info Strip */}
      <div className="bg-[#07152B] text-[#E9D7AC] border-b border-[#C9A24D]/25 px-4 sm:px-6 py-2">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3 caption-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={14} weight="fill" className="text-[#C9A24D]" />
              <span>{address}</span>
            </span>
            {hours ? (
              <span className="hidden md:inline-flex items-center gap-1.5 text-[#CBB88A]">
                <Clock size={14} className="text-[#C9A24D]" />
                <span>{hours}</span>
              </span>
            ) : null}
          </div>

          <a
            href={`tel:${settings?.phone_primary || '01002606591'}`}
            dir="ltr"
            className="tabular-nums inline-flex items-center gap-1.5 font-semibold text-[#F4DDA0] hover:underline"
          >
            <Phone size={13} weight="fill" className="text-[#C9A24D]" />
            <span>{settings?.phone_primary || '01002606591'}</span>
          </a>
        </div>
      </div>

      {/* Floating Material Design 3 Translucent Navigation Bar */}
      <header className="sticky top-3 z-50 px-3 sm:px-6 mt-3 pointer-events-none">
        <nav
          aria-label="Primary"
          className="pointer-events-auto mx-auto max-w-6xl flex items-center justify-between gap-3 rounded-2xl border border-[#E6DFD2] dark:border-[#C9A24D]/25 bg-white/90 dark:bg-[#0B1B33]/90 backdrop-blur-md px-4 py-2.5 m3-card"
        >
          {/* Brand Logo */}
          <a
            href="#hero"
            className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#07152B] ring-1 ring-[#C9A24D]/40">
              <AlhagLogo size={30} />
            </div>
            <div className="leading-tight">
              <span className="caption-4 block text-[#9A7524] dark:text-[#C9A24D]">
                {t.brandPrefix}
              </span>
              <span className="title-3 whitespace-nowrap font-semibold text-[#07152B] dark:text-[#F6E9C8]">
                {t.brandMain}
              </span>
            </div>
          </a>

          {/* Desktop Navigation Pills */}
          <ul className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const isCurrent = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`title-4 whitespace-nowrap rounded-xl px-3 py-2 transition-colors duration-300 ease-weighted focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D] ${
                      isCurrent
                        ? 'bg-[#07152B] text-[#F4DDA0] dark:bg-[#C9A24D]/20 dark:text-[#F4DDA0]'
                        : 'text-slate-700 hover:text-[#07152B] hover:bg-[#F3EFE6] dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Action Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t.nav.switchLang}
              className="button-xsm inline-flex items-center gap-1.5 rounded-xl border border-[#E5DEC9] dark:border-[#C9A24D]/30 bg-[#FAF8F5] dark:bg-[#07152B] px-2.5 py-2 text-[#07152B] dark:text-[#E7D39F] hover:bg-[#F1ECE1] dark:hover:bg-white/5 active:scale-[0.98] transition-[background-color,transform] duration-300 ease-weighted"
            >
              <Globe size={15} />
              <span>{t.nav.switchLang}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark}
              className="inline-flex items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#C9A24D]/30 bg-[#FAF8F5] dark:bg-[#07152B] p-2 text-[#07152B] dark:text-[#E7D39F] hover:bg-[#F1ECE1] dark:hover:bg-white/5 active:scale-[0.98] transition-[background-color,transform] duration-300 ease-weighted"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Inquiry Bag Button */}
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={t.nav.inquiryBag}
              className="relative button-sm whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border border-[#C9A24D]/60 bg-[#FAF6EC] dark:bg-[#07152B] px-3 py-2 text-[#07152B] dark:text-[#F4DDA0] hover:bg-[#F3EBD8] dark:hover:bg-white/10 active:scale-[0.98] transition-[background-color,transform] duration-300 ease-weighted"
            >
              <Bag size={18} weight="duotone" className="text-[#9A7524] dark:text-[#C9A24D]" />
              <span className="hidden sm:inline">{t.nav.inquiryBag}</span>
              {bagCount > 0 ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#07152B] dark:bg-[#C9A24D] px-1.5 text-[11px] font-bold text-[#F4DDA0] dark:text-[#07152B] tabular-nums">
                  {bagCount}
                </span>
              ) : null}
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="button-sm whitespace-nowrap hidden xl:inline-flex items-center gap-1.5 rounded-xl bg-[#07152B] dark:bg-[#C9A24D] px-3.5 py-2 text-[#F4DDA0] dark:text-[#07152B] hover:bg-[#0F2447] dark:hover:bg-[#D7B360] active:scale-[0.98] transition-[background-color,transform] duration-300 ease-weighted"
            >
              <WhatsappLogo size={17} weight="fill" />
              <span>{t.nav.whatsappCta}</span>
            </a>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="lg:hidden relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5DEC9] dark:border-[#C9A24D]/30 text-[#07152B] dark:text-[#F3DDA1]"
            >
              <span
                className={`absolute h-0.5 w-4 bg-current transition-transform duration-500 ease-weighted ${
                  menuOpen ? 'rotate-45 translate-y-0' : '-translate-y-1.5'
                }`}
              />
              <span
                className={`absolute h-0.5 w-4 bg-current transition-opacity duration-300 ease-weighted ${
                  menuOpen ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`absolute h-0.5 w-4 bg-current transition-transform duration-500 ease-weighted ${
                  menuOpen ? '-rotate-45 translate-y-0' : 'translate-y-1.5'
                }`}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Full-Height Mobile Navigation Drawer */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 lg:hidden bg-[#FAF8F5]/95 dark:bg-[#061121]/95 backdrop-blur-xl transition-opacity duration-500 ease-weighted ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex h-full flex-col justify-center px-8 pt-24 pb-10">
          <ul className="space-y-4">
            {navItems.map((item, idx) => {
              const delay = Math.min(idx * 60, 360);
              return (
                <li
                  key={item.id}
                  style={{ transitionDelay: menuOpen ? `${delay}ms` : '0ms' }}
                  className={`transition-[opacity,transform] duration-500 ease-weighted ${
                    menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                  }`}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="heading-4 block py-2 text-[#07152B] dark:text-[#F6E9C8] hover:text-[#9A7524] dark:hover:text-[#C9A24D]"
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="mt-10">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
              className="button-md inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#07152B] dark:bg-[#C9A24D] px-4 py-3 text-[#F4DDA0] dark:text-[#07152B]"
            >
              <WhatsappLogo size={20} weight="fill" />
              <span>{t.nav.whatsappCta}</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
};
