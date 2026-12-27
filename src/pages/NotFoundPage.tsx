import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import { AlhagLogo } from '../components/AlhagLogo';
import { useApp } from '../context/AppContext';

export const NotFoundPage: React.FC = () => {
  const { t, isRtl } = useApp();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16 bg-slate-50 dark:bg-[#061121] text-slate-900 dark:text-[#F6E9C8] text-center">
      <AlhagLogo size={64} className="mb-6" />
      <span className="caption-3 rounded-full border border-[#C9A24D]/40 bg-[#C9A24D]/10 px-3 py-1 text-[#9A7524] dark:text-[#DFC57F]">
        {t.notFound.code}
      </span>
      <h1 className="heading-2 mt-4 max-w-xl">{t.notFound.heading}</h1>
      <p className="body-3 mt-4 max-w-md text-slate-600 dark:text-slate-300">
        {t.notFound.desc}
      </p>
      <Link
        to="/"
        className="button-md mt-8 inline-flex items-center gap-2 rounded-lg bg-[#C9A24D] px-3 py-2 text-[#07152B] hover:bg-[#D8B460] active:scale-[0.98] transition-[background-color,transform] duration-300 ease-weighted focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]"
      >
        <span>{t.notFound.backHome}</span>
        {isRtl ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
      </Link>
    </main>
  );
};
