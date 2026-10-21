// useDismiss Hook
// Universal click-outside and Escape-key listener for overlays

import { useEffect, useRef, useCallback } from 'react';

interface UseDismissOptions {
  onDismiss: () => void;
  enabled?: boolean;
}

export function useDismiss({ onDismiss, enabled = true }: UseDismissOptions) {
  const ref = useRef<HTMLElement>(null);

  const handleClickOutside = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if (!enabled || !ref.current) return;
      if (!ref.current.contains(event.target as Node)) {
        onDismiss();
      }
    },
    [enabled, onDismiss]
  );

  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;
      if (event.key === 'Escape') {
        onDismiss();
      }
    },
    [enabled, onDismiss]
  );

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [handleClickOutside, handleEscape, enabled]);

  return ref;
}