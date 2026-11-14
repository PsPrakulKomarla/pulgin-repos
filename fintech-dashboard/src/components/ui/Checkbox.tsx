// Checkbox Component
// Form choice control with draw-on checkmark, spring press feedback

'use client';

import { forwardRef, useEffect, useRef, type InputHTMLAttributes, type Ref } from 'react';
import { motion, AnimatePresence, type Transition } from 'motion/react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

const SPRING_BOUNCE: Transition = { type: 'spring', stiffness: 300, damping: 18, mass: 0.8 };
const SPRING_PRESS: Transition = { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      className,
      label,
      indeterminate = false,
      checked,
      disabled,
      id: providedId,
      onCheckedChange,
      onChange,
      ...props
    },
    ref
  ) => {
    const generatedId = `checkbox-${Math.random().toString(36).substr(2, 9)}`;
    const id = providedId || generatedId;
    const innerRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const setInputRef = (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    return (
      <div className="flex items-center gap-2">
        <motion.label className="relative inline-flex cursor-pointer" htmlFor={id}>
          <input
            ref={setInputRef}
            type="checkbox"
            id={id}
            checked={checked}
            disabled={disabled}
            className="sr-only peer"
            onChange={(event) => {
              onCheckedChange?.(event.target.checked);
              onChange?.(event);
            }}
            {...props}
          />
          <motion.div
            className={cn(
              'relative flex items-center justify-center',
              'w-5 h-5 rounded-sm border-2',
              'bg-white dark:bg-zinc-900',
              'border-zinc-300 dark:border-zinc-600',
              'peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'peer-checked:bg-blue-600 peer-checked:border-blue-600',
              'peer-checked:dark:bg-blue-500 peer-checked:dark:border-blue-500',
              'peer-indeterminate:bg-blue-600 peer-indeterminate:border-blue-600',
              'transition-colors duration-150'
            )}
            whileTap={{ scale: 0.9 }}
            transition={SPRING_PRESS}
          >
            <AnimatePresence>
              {(checked || indeterminate) && (
                <motion.svg
                  className="absolute w-3.5 h-3.5 text-white stroke-current"
                  viewBox="0 0 24 24"
                  fill="none"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.5, rotate: 10 }}
                  transition={SPRING_BOUNCE}
                >
                  {indeterminate ? (
                    <line x1="5" y1="12" x2="19" y2="12" />
                  ) : (
                    <polyline points="20 6 9 17 4 12" />
                  )}
                </motion.svg>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.label>
        {label && (
          <span
            className={cn(
              'text-sm text-zinc-700 dark:text-zinc-300',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {label}
          </span>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';