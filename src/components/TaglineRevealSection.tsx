import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export const TaglineRevealSection: React.FC = () => {
  const { t } = useApp();
  const containerRef = useRef<HTMLElement | null>(null);
  const words = useMemo(() => t.taglineReveal.text.split(' '), [t.taglineReveal.text]);
  const [activeCount, setActiveCount] = useState<number>(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setActiveCount(words.length);
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Start activating words as top enters 82% viewport height, finish by 32% viewport height
      const startY = vh * 0.82;
      const endY = vh * 0.28;
      const rawProgress = (startY - rect.top) / (startY - endY);
      const clamped = Math.max(0, Math.min(1, rawProgress));
      const nextCount = Math.round(clamped * words.length);
      setActiveCount((prev) => (nextCount > prev ? nextCount : nextCount));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [words.length]);

  return (
    <section
      ref={containerRef}
      aria-label={t.taglineReveal.eyebrow}
      className="py-16 sm:py-24 px-4 sm:px-6 border-y border-slate-200 dark:border-[#C9A24D]/15 bg-white dark:bg-[#081529]"
    >
      <div className="mx-auto max-w-5xl">
        <span className="caption-3 inline-block uppercase tracking-widest text-[#9A7524] dark:text-[#C9A24D] mb-4">
          {t.taglineReveal.eyebrow}
        </span>

        <p className="heading-3 max-w-[680px] text-slate-900 dark:text-[#F8F3E6]">
          {words.map((word, index) => {
            const isActivated = index < activeCount;
            return (
              <React.Fragment key={`${word}_${index}`}>
                <span
                  className={`inline-block transition-opacity duration-500 ease-weighted ${
                    isActivated ? 'opacity-100' : 'opacity-30'
                  }`}
                >
                  {word}
                </span>{' '}
              </React.Fragment>
            );
          })}
        </p>
      </div>
    </section>
  );
};
