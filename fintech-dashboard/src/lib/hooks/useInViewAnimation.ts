// useInViewAnimation Hook
// Viewport intersection trigger with reduced-motion support for staggered entry

import { useEffect, useRef, useState, useCallback } from 'react';
import { useReducedMotion } from 'motion/react';

interface UseInViewAnimationOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
  delay?: number;
  stagger?: number;
}

export function useInViewAnimation(
  itemCount: number,
  options: UseInViewAnimationOptions = {}
) {
  const {
    threshold = 0.1,
    rootMargin = '0px',
    triggerOnce = true,
    delay = 0,
    stagger = 0.06,
  } = options;

  const reduce = useReducedMotion();
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set());
  const elementRefs = useRef<(HTMLElement | null)[]>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const setRef = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      elementRefs.current[index] = el;
    },
    []
  );

  useEffect(() => {
    if (reduce) {
      // Immediately show all items when reduced motion is enabled
      setVisibleItems(new Set(Array.from({ length: itemCount }, (_, i) => i)));
      return;
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = elementRefs.current.indexOf(entry.target as HTMLElement);
          if (index === -1) return;

          if (entry.isIntersecting) {
            setTimeout(() => {
              setVisibleItems((prev) => new Set([...prev, index]));
            }, delay + index * stagger * 1000);

            if (triggerOnce && observerRef.current) {
              observerRef.current.unobserve(entry.target);
            }
          } else if (!triggerOnce) {
            setVisibleItems((prev) => {
              const next = new Set(prev);
              next.delete(index);
              return next;
            });
          }
        });
      },
      { threshold, rootMargin }
    );

    elementRefs.current.forEach((el) => {
      if (el && observerRef.current) {
        observerRef.current.observe(el);
      }
    });

    return () => {
      observerRef.current?.disconnect();
    };
  }, [reduce, itemCount, threshold, rootMargin, triggerOnce, delay, stagger]);

  return { setRef, visibleItems };
}

export function useStaggeredAnimation(
  itemCount: number,
  baseDelay = 0,
  stagger = 0.06
) {
  const reduce = useReducedMotion();

  if (reduce) {
    return Array.from({ length: itemCount }, (_, i) => ({
      initial: false,
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0 },
    }));
  }

  return Array.from({ length: itemCount }, (_, i) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: 0.5,
      delay: baseDelay + i * stagger,
      ease: [0.16, 1, 0.3, 1],
    },
  }));
}