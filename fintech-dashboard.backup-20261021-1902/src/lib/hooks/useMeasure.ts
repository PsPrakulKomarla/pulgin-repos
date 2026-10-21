// useMeasure Hook
// Performant ResizeObserver measurement hook for zero-layout-shift container morphing

import * as React from 'react';
import { useEffect, useRef, useState, useCallback } from 'react';

interface Rect {
  width: number;
  height: number;
  top: number;
  left: number;
  right: number;
  bottom: number;
  x: number;
  y: number;
}

export function useMeasure(): [React.RefCallback<Element>, Rect] {
  const [rect, setRect] = useState<Rect>({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    x: 0,
    y: 0,
  });

  const observerRef = useRef<ResizeObserver | null>(null);

  const ref = useCallback((node: Element | null) => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    if (node) {
      observerRef.current = new ResizeObserver((entries) => {
        if (entries[0]) {
          const { width, height, top, left, right, bottom, x, y } = entries[0].contentRect;
          setRect({ width, height, top, left, right, bottom, x, y });
        }
      });
      observerRef.current.observe(node);
    }
  }, []);

  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  return [ref, rect];
}