// useHoverCapable Hook
// Restricts hover-only transformations to devices with true pointer input
// Prevents sticky phantom taps on mobile

import { useEffect, useState } from 'react';

export function useHoverCapable(): boolean {
  const [hoverCapable, setHoverCapable] = useState(false);

  useEffect(() => {
    const checkHover = () => {
      // Check for hover capability using media query
      const hoverMQ = window.matchMedia('(hover: hover)');
      const pointerMQ = window.matchMedia('(pointer: fine)');
      setHoverCapable(hoverMQ.matches && pointerMQ.matches);
    };

    checkHover();

    const hoverMQ = window.matchMedia('(hover: hover)');
    const pointerMQ = window.matchMedia('(pointer: fine)');

    const handler = () => checkHover();
    hoverMQ.addEventListener('change', handler);
    pointerMQ.addEventListener('change', handler);

    return () => {
      hoverMQ.removeEventListener('change', handler);
      pointerMQ.removeEventListener('change', handler);
    };
  }, []);

  return hoverCapable;
}