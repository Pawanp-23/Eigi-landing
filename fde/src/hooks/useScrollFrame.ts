import { useEffect, useRef } from 'react';

/**
 * Runs `measure` once on mount and then at most once per animation frame while
 * the page scrolls or resizes. The latest callback is always used.
 */
export function useScrollFrame(measure: () => void) {
  const saved = useRef(measure);

  useEffect(() => {
    saved.current = measure;
  });

  useEffect(() => {
    let frame = 0;

    const run = () => {
      frame = 0;
      saved.current();
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };

    run();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
    };
  }, []);
}

/**
 * 0 when the element's top reaches `start` (a fraction of the viewport height),
 * 1 when its bottom reaches `end`.
 */
export function scrollProgress(el: Element, start = 0.85, end = 0.35) {
  const rect = el.getBoundingClientRect();
  const distance = rect.height + (start - end) * innerHeight;

  return Math.max(0, Math.min(1, (start * innerHeight - rect.top) / distance));
}
