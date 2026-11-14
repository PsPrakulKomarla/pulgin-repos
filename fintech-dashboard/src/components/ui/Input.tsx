// Input Component
// Text input with label, left/right icons, error handling

'use client';

import { forwardRef, type Ref, useId, type ReactNode } from 'react';
import { motion, type Transition, type HTMLMotionProps } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';

const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };
const SPRING_PRESS: Transition = { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 };

export interface InputProps extends Omit<HTMLMotionProps<'input'>, 'ref'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  stylePreset?: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      stylePreset = 'minimal',
      id: providedId,
      disabled,
      required,
      ...props
    },
    ref
  ) => {
    const tokens = getStylePreset(stylePreset);
    const generatedId = useId();
    const id = providedId || generatedId;
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;
    const hasError = Boolean(error);

    return (
      <div className="w-full">
        {label && (
          <motion.label
            htmlFor={id}
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={TRANSITION_FAST}
          >
            {label}
            {required && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
          </motion.label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 pointer-events-none">
              {leftIcon}
            </div>
          )}
          <motion.input
            ref={ref}
            id={id}
            className={cn(
              'w-full rounded-lg border bg-white dark:bg-zinc-900',
              'text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500',
              'disabled:bg-zinc-100 dark:disabled:bg-zinc-800 disabled:cursor-not-allowed',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              'transition-colors duration-150',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              hasError
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                : `${tokens.input} focus:border-blue-500 focus:ring-blue-500/20`,
              className
            )}
            disabled={disabled}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : helperText ? helperId : undefined}
            {...props}
            whileFocus={{ scale: 1.01 }}
            transition={SPRING_PRESS}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 pointer-events-none">
              {rightIcon}
            </div>
          )}
          {hasError && (
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={TRANSITION_FAST}
              className="absolute bottom-full left-0 mb-1 text-xs text-red-500"
            >
              {error}
            </motion.span>
          )}
        </div>
        {(helperText && !hasError) && (
          <motion.p
            id={helperId}
            className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={TRANSITION_FAST}
          >
            {helperText}
          </motion.p>
        )}
        {hasError && (
          <motion.p
            id={errorId}
            className="mt-1.5 text-xs text-red-500"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={TRANSITION_FAST}
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';