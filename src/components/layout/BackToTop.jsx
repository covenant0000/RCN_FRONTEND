import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

const SCROLL_THRESHOLD = 400;

const BackToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > SCROLL_THRESHOLD);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      style={{ bottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))' }}
      className={[
        // position + stacking
        'fixed right-5 z-40',
        // size: 48 px on phones, 52 px on desktop
        'w-12 h-12 md:w-[52px] md:h-[52px]',
        // shape
        'rounded-full flex items-center justify-center',
        // gold background, navy ring
        'bg-[#D4A84F]',
        'ring-2 ring-[#14213D] dark:ring-white/80 ring-offset-0',
        // shadow — strong enough to lift off photos and dark sections
        'shadow-[0_4px_16px_rgba(20,33,61,0.35),0_1px_4px_rgba(20,33,61,0.25)]',
        'dark:shadow-[0_4px_16px_rgba(0,0,0,0.6),0_1px_4px_rgba(0,0,0,0.4)]',
        // hover: lift + brighten; active: press down
        'hover:bg-[#E0BA68] hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(20,33,61,0.4),0_2px_6px_rgba(20,33,61,0.25)]',
        'active:scale-95 active:translate-y-0',
        // focus ring
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A84F] focus-visible:ring-offset-2',
        'focus-visible:ring-offset-[#FAF8F2] dark:focus-visible:ring-offset-[#0D1527]',
        // transitions (motion-safe only)
        'motion-safe:transition-[opacity,transform,box-shadow,background-color] motion-safe:duration-300',
        // show / hide
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none',
      ].join(' ')}
    >
      <ArrowUp
        className="w-5 h-5 md:w-[22px] md:h-[22px] text-[#14213D]"
        strokeWidth={2.5}
        aria-hidden="true"
      />
    </button>
  );
};

export default BackToTop;
