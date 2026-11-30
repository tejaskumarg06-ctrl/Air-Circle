import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Staggers `[data-animate="hero"]` and `[data-animate="card"]` elements
 * inside `containerRef` whenever `triggerKey` changes.
 * Respects `prefers-reduced-motion: reduce`.
 */
export function usePageTransition(
  containerRef: React.RefObject<HTMLElement | null>,
  triggerKey: string
) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const heroes = el.querySelectorAll('[data-animate="hero"]');
        const cards = el.querySelectorAll('[data-animate="card"]');

        if (heroes.length > 0) {
          gsap.fromTo(
            heroes,
            { y: 12, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.42,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }

        if (cards.length > 0) {
          gsap.fromTo(
            cards,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.05,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }, el);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [containerRef, triggerKey]);
}

/**
 * Smoothly tweens a numeric value for AQI, pollutant, or participation counters.
 */
export function useAnimatedNumber(target: number | null | undefined, decimals = 0): string {
  const [display, setDisplay] = useState<string>(() =>
    target !== null && target !== undefined && Number.isFinite(target)
      ? target.toFixed(decimals)
      : '—'
  );
  const objRef = useRef({ val: target ?? 0 });

  useEffect(() => {
    if (target === null || target === undefined || !Number.isFinite(target)) {
      setDisplay('—');
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplay(target.toFixed(decimals));
      return;
    }

    const tween = gsap.to(objRef.current, {
      val: target,
      duration: 0.65,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplay(objRef.current.val.toFixed(decimals));
      },
    });

    return () => {
      tween.kill();
    };
  }, [target, decimals]);

  return display;
}
