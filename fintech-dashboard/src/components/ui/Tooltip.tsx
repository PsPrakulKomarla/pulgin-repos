// Tooltip Component
// Hover/focus tooltip with blur enter/exit and spring spawn

'use client';

import { useState, useRef, useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence, type Transition } from 'motion/react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { useDismiss } from '@/lib/hooks';

const SPRING_PANEL: Transition = { type: 'spring', stiffness: 420, damping: 40, mass: 0.5 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  delay?: number;
  offset?: number;
}

const sidePositions = {
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const alignPositions = {
  start: 0,
  center: 0.5,
  end: 1,
};

export function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  delay = 200,
  offset = 8,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const updatePosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const { x: sideX, y: sideY } = sidePositions[side];
    const alignFactor = alignPositions[align];

    let left = triggerRect.left + triggerRect.width * alignFactor - tooltipRect.width * alignFactor;
    let top = triggerRect.top + triggerRect.height * alignFactor - tooltipRect.height * alignFactor;

    if (side === 'top') {
      top = triggerRect.top - tooltipRect.height - offset;
    } else if (side === 'bottom') {
      top = triggerRect.bottom + offset;
    } else if (side === 'left') {
      left = triggerRect.left - tooltipRect.width - offset;
    } else if (side === 'right') {
      left = triggerRect.right + offset;
    }

    // Add side-based offset
    left += sideX * offset;
    top += sideY * offset;

    setPosition({ top, left });
  };

  const handleOpen = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true);
      requestAnimationFrame(updatePosition);
    }, delay);
  };

  const handleClose = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(false);
  };

  const dismissRef = useDismiss({ onDismiss: handleClose, enabled: isOpen });

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition, true);
    }
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  const tooltipContent = isOpen && (
    <motion.div
      ref={(el) => {
        tooltipRef.current = el;
        dismissRef.current = el;
      }}
      className={cn(
        'fixed z-50 px-3 py-2 text-sm font-medium text-zinc-950 dark:text-zinc-50',
        'bg-zinc-950 dark:bg-white rounded-lg shadow-lg',
        'whitespace-nowrap pointer-events-none',
        'border border-zinc-200 dark:border-zinc-800'
      )}
      style={{ top: position.top, left: position.left }}
      initial={{ opacity: 0, scale: 0.9, y: side === 'top' ? 8 : side === 'bottom' ? -8 : 0, x: side === 'left' ? 8 : side === 'right' ? -8 : 0 }}
      animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: side === 'top' ? 8 : side === 'bottom' ? -8 : 0, x: side === 'left' ? 8 : side === 'right' ? -8 : 0 }}
      transition={SPRING_PANEL}
    >
      {content}
      <motion.div
        className="absolute w-2 h-2 bg-zinc-950 dark:bg-white rotate-45 border-t border-l border-zinc-200 dark:border-zinc-800"
        style={{
          top: side === 'bottom' ? '-4px' : side === 'top' ? 'auto' : '50%',
          bottom: side === 'top' ? '-4px' : 'auto',
          left: align === 'center' ? '50%' : align === 'start' ? '8px' : 'auto',
          right: align === 'end' ? '8px' : 'auto',
          transform: 'translateX(-50%) translateY(-50%)',
        }}
      />
    </motion.div>
  );

  return (
    <div ref={triggerRef} className="inline-flex" onMouseEnter={handleOpen} onMouseLeave={handleClose} onFocus={handleOpen} onBlur={handleClose}>
      {children}
      <AnimatePresence>{tooltipContent}</AnimatePresence>
    </div>
  );
}