'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/site/Icons';

// A thin bar at the top showing how far the page is read, and a back-to-top button.
export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
      setShowTop(window.scrollY > 600);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[70] h-1 w-full">
        <div
          className="h-full origin-left bg-gradient-to-r from-site-accent to-site-accent2"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {showTop && (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-50 inline-flex h-12 w-12 items-center justify-center rounded-full bg-site-accent text-site-bg shadow-glow transition hover:opacity-90"
        >
          <Icon name="arrow" className="h-5 w-5 -rotate-90" />
        </button>
      )}
    </>
  );
}
