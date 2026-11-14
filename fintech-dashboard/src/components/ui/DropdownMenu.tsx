// DropdownMenu Component
// Composable dropdown menu with animations

'use client';

import * as React from 'react';
import { useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence, type Transition, type HTMLMotionProps } from 'motion/react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { useDismiss } from '@/lib/hooks';
import { ChevronRight } from 'lucide-react';

const SPRING_PANEL: Transition = { type: 'spring', stiffness: 420, damping: 40, mass: 0.5 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };
const SPRING_PRESS: Transition = { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 };

export interface DropdownMenuProps {
  children: ReactNode;
}

export interface DropdownMenuTriggerProps {
  asChild?: boolean;
  children: ReactNode;
}

export interface DropdownMenuContentProps {
  children: ReactNode;
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'bottom' | 'left' | 'right';
  sideOffset?: number;
  className?: string;
}

export interface DropdownMenuItemProps extends Omit<HTMLMotionProps<'button'>, 'ref'> {
  inset?: boolean;
  shortcut?: string;
  icon?: ReactNode;
  destructive?: boolean;
  children?: ReactNode;
}

export interface DropdownMenuSeparatorProps extends Omit<HTMLMotionProps<'div'>, 'ref'> {}

const DropdownMenuContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
} | null>(null);

function useDropdownMenu() {
  const context = React.useContext(DropdownMenuContext);
  if (!context) {
    throw new Error('DropdownMenu components must be used within DropdownMenu');
  }
  return context;
}

export function DropdownMenu({ children }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen, triggerRef }}>
      {children}
    </DropdownMenuContext.Provider>
  );
}

export function DropdownMenuTrigger({ asChild = false, children }: DropdownMenuTriggerProps) {
  const { open, setOpen, triggerRef } = useDropdownMenu();

  if (asChild) {
    return React.cloneElement(
      children as React.ReactElement<{
        ref?: React.Ref<HTMLButtonElement>;
        onClick?: (event: React.MouseEvent) => void;
        'aria-haspopup'?: string;
        'aria-expanded'?: boolean;
      }>,
      {
        ref: triggerRef,
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          setOpen(!open);
        },
        'aria-haspopup': 'menu',
        'aria-expanded': open,
      }
    );
  }

  return (
    <button
      ref={triggerRef}
      onClick={(e) => {
        e.stopPropagation();
        setOpen(!open);
      }}
      aria-haspopup="menu"
      aria-expanded={open}
      className="inline-flex"
    >
      {children}
    </button>
  );
}

export function DropdownMenuContent({
  children,
  align = 'center',
  side = 'bottom',
  sideOffset = 4,
  className,
}: DropdownMenuContentProps) {
  const { open, setOpen, triggerRef } = useDropdownMenu();
  const contentRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const dismissRef = useDismiss({ onDismiss: () => setOpen(false), enabled: open });

  const updatePosition = useCallback(() => {
    if (!triggerRef.current || !contentRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();

    let top = 0;
    let left = 0;

    if (side === 'bottom') {
      top = triggerRect.bottom + sideOffset;
    } else if (side === 'top') {
      top = triggerRect.top - contentRect.height - sideOffset;
    } else if (side === 'left') {
      left = triggerRect.left - contentRect.width - sideOffset;
      top = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
    } else if (side === 'right') {
      left = triggerRect.right + sideOffset;
      top = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
    }

    if (side === 'bottom' || side === 'top') {
      if (align === 'start') {
        left = triggerRect.left;
      } else if (align === 'center') {
        left = triggerRect.left + (triggerRect.width - contentRect.width) / 2;
      } else if (align === 'end') {
        left = triggerRect.right - contentRect.width;
      }
    }

    setPosition({ top, left });
  }, [triggerRef, contentRef, side, align, sideOffset]);

  useEffect(() => {
    if (open) {
      updatePosition();
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition, true);
    }
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition]);

  const portalContent = open && (
    <motion.div
      ref={(el) => {
        contentRef.current = el;
        dismissRef.current = el;
      }}
      className={cn(
        'fixed z-50 min-w-[160px] max-w-[320px]',
        'bg-white dark:bg-zinc-950 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-800',
        'py-1.5 overflow-hidden',
        className
      )}
      style={{ top: position.top, left: position.left }}
      initial={{ opacity: 0, scale: 0.95, y: side === 'top' ? 8 : -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: side === 'top' ? 8 : -8 }}
      transition={SPRING_PANEL}
      role="menu"
    >
      {children}
    </motion.div>
  );

  return portalContent ? createPortal(portalContent, document.body) : null;
}

export function DropdownMenuItem({
  children,
  inset = false,
  shortcut,
  icon,
  destructive = false,
  onClick,
  className,
  ...props
}: DropdownMenuItemProps) {
  const { setOpen } = useDropdownMenu();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setOpen(false);
    onClick?.(event);
  };

  return (
    <motion.button
      {...props}
      onClick={handleClick}
      className={cn(
        'w-full flex items-center gap-2 px-3 py-2 text-sm',
        'text-zinc-950 dark:text-zinc-100',
        'hover:bg-zinc-100 dark:hover:bg-zinc-800',
        'focus:outline-none focus:bg-zinc-100 dark:focus:bg-zinc-800',
        'transition-colors duration-100',
        destructive && 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20',
        inset && 'pl-8',
        className
      )}
      whileTap={{ scale: 0.98 }}
      transition={SPRING_PRESS}
      role="menuitem"
    >
      {icon && <span className="w-4 h-4 flex-shrink-0">{icon}</span>}
      <span className="flex-1 text-left">{children}</span>
      {shortcut && <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">{shortcut}</span>}
    </motion.button>
  );
}

export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return (
    <motion.div
      className={cn('h-px bg-zinc-200 dark:bg-zinc-800 mx-2 my-1.5', className)}
      initial={{ opacity: 0, scaleX: 0 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={TRANSITION_FAST}
      {...props}
    />
  );
}