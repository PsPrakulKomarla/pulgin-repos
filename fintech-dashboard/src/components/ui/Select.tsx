// Select Component
// Composable select primitives with animated panel

'use client';

import * as React from 'react';
import { useState, useRef, useEffect, useId, type ReactNode } from 'react';
import { motion, AnimatePresence, type Transition, type HTMLMotionProps } from 'motion/react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';
import { useDismiss } from '@/lib/hooks';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';

const SPRING_PANEL: Transition = { type: 'spring', stiffness: 420, damping: 40, mass: 0.5 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };
const SPRING_PRESS: Transition = { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 };

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

interface SelectTriggerProps {
  className?: string;
  children?: ReactNode;
}

interface SelectValueProps {
  placeholder?: string;
}

interface SelectContentProps {
  children: ReactNode;
  position?: 'popper' | 'inline';
  className?: string;
}

interface SelectItemProps extends Omit<HTMLMotionProps<'div'>, 'ref'> {
  value: string;
  disabled?: boolean;
  children: ReactNode;
}

const SelectContext = React.createContext<{
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

function useSelect() {
  const context = React.useContext(SelectContext);
  if (!context) {
    throw new Error('Select components must be used within Select');
  }
  return context;
}

export function Select({
  value,
  onValueChange,
  placeholder,
  disabled = false,
  className,
  children,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleItemClick = (itemValue: string) => {
    onValueChange(itemValue);
    setOpen(false);
  };

  const dismissRef = useDismiss({ onDismiss: () => setOpen(false), enabled: open });

  return (
    <SelectContext.Provider
      value={{
        value,
        onValueChange: handleItemClick,
        disabled,
        placeholder,
        triggerRef,
        contentRef,
        open,
        setOpen,
      }}
    >
      <div className={cn('relative w-full', className)}>{children}</div>
    </SelectContext.Provider>
  );
}

export function SelectTrigger({ className, children }: SelectTriggerProps) {
  const { value, disabled, triggerRef, open, setOpen, placeholder } = useSelect();
  const tokens = getStylePreset('minimal');

  return (
    <motion.button
      ref={triggerRef}
      type="button"
      disabled={disabled}
      onClick={() => !disabled && setOpen(!open)}
      className={cn(
        'w-full flex items-center justify-between px-3 py-2',
        'bg-white dark:bg-zinc-900',
        'border rounded-lg',
        'text-left',
        'transition-colors duration-150',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-zinc-400 dark:hover:border-zinc-600',
        tokens.cardBorder,
        className
      )}
      whileTap={{ scale: 0.99 }}
      transition={SPRING_PRESS}
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-disabled={disabled}
    >
      <span className={cn(
        'truncate',
        value ? 'text-zinc-950 dark:text-white' : 'text-zinc-400 dark:text-zinc-500'
      )}>
        {value || children || placeholder}
      </span>
      <motion.span
        className={cn('flex-shrink-0 ml-2 text-zinc-400', open && 'rotate-180')}
        animate={{ rotate: open ? 180 : 0 }}
        transition={SPRING_PANEL}
      >
        <ChevronDown className="w-4 h-4" />
      </motion.span>
    </motion.button>
  );
}

export function SelectContent({ children, className }: SelectContentProps) {
  const { open, contentRef, value, setOpen } = useSelect();
  const tokens = getStylePreset('minimal');
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });

  const triggerRef = useSelect().triggerRef;

  useEffect(() => {
    if (open && triggerRef.current && contentRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const contentRect = contentRef.current.getBoundingClientRect();

      setPosition({
        top: triggerRect.bottom + 4,
        left: triggerRect.left,
        width: triggerRect.width,
      });
    }
  }, [open, triggerRef, contentRef]);

  useEffect(() => {
    if (open) {
      window.addEventListener('resize', () => {
        if (triggerRef.current) {
          const triggerRect = triggerRef.current.getBoundingClientRect();
          setPosition((prev) => ({ ...prev, top: triggerRect.bottom + 4, left: triggerRect.left, width: triggerRect.width }));
        }
      });
    }
    return () => window.removeEventListener('resize', () => {});
  }, [open, triggerRef]);

  if (!open) return null;

  return createPortal(
    <motion.div
      ref={contentRef}
      className={cn(
        'fixed z-50 min-w-[200px] max-h-60 overflow-y-auto',
        'bg-white dark:bg-zinc-950 rounded-lg shadow-lg border',
        tokens.cardBorder,
        'py-1.5',
        className
      )}
      style={{ top: position.top, left: position.left, width: position.width }}
      initial={{ opacity: 0, scale: 0.95, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -8 }}
      transition={SPRING_PANEL}
      role="listbox"
      aria-orientation="vertical"
    >
      {children}
    </motion.div>,
    document.body
  );
}

export function SelectItem({ value, disabled = false, children, className, ...props }: SelectItemProps) {
  const { value: selectedValue, onValueChange, disabled: selectDisabled } = useSelect();
  const isSelected = value === selectedValue;
  const isDisabled = disabled || selectDisabled;

  const handleClick = () => {
    if (!isDisabled) onValueChange(value);
  };

  const tokens = getStylePreset('minimal');

  return (
    <motion.div
      role="option"
      aria-selected={isSelected}
      aria-disabled={isDisabled}
      onClick={handleClick}
      className={cn(
        'px-3 py-2 text-sm cursor-pointer transition-colors duration-100',
        'focus:outline-none',
        isSelected ? `${tokens.accentMuted} ${tokens.accentText} font-medium` : 'text-zinc-950 dark:text-white',
        isDisabled && 'opacity-50 cursor-not-allowed',
        !isSelected && 'hover:bg-zinc-100 dark:hover:bg-zinc-800',
        className
      )}
      whileTap={{ scale: 0.99 }}
      transition={SPRING_PRESS}
      {...props}
    >
      <div className="flex items-center gap-2">
        {isSelected && <Check className="w-4 h-4 flex-shrink-0" />}
        <span className="flex-1">{children}</span>
      </div>
    </motion.div>
  );
}
