import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

const SCROLL_THRESHOLD = 400;

const BackToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > SCROLL_THRESHOLD);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed z-40 right-4 sm:right-6 bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:bottom-6 w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center bg-[#14213D] text-[#D4A84F] border border-[#D4A84F]/50 hover:bg-[#D4A84F] hover:text-[#14213D] hover:border-[#D4A84F] dark:bg-[#D4A84F] dark:text-[#14213D] dark:border-[#14213D]/20 dark:hover:bg-[#E0BA68] shadow-lg shadow-[#14213D]/25 dark:shadow-black/50 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A84F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F2] dark:focus-visible:ring-offset-[#0D1527] ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-5 h-5" aria-hidden="true" />
    </button>
  );
};

export default BackToTop;
