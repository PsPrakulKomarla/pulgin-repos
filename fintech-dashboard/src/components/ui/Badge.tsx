// Badge Component
// Status badge with variants and animations

'use client';

import { forwardRef, type ReactNode, type Ref } from 'react';
import { motion, type Transition, type HTMLMotionProps } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';

const SPRING_BOUNCE: Transition = { type: 'spring', stiffness: 300, damping: 18, mass: 0.8 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };

export interface BadgeProps extends Omit<HTMLMotionProps<'span'>, 'ref'> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  stylePreset?: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
  children?: ReactNode;
}

const variantStyles = (tokens: ReturnType<typeof getStylePreset>) => ({
  default: tokens.badge,
  success: 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800',
  warning: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  danger: 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
  info: 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  outline: 'bg-transparent border-current text-current',
});

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
  lg: 'px-3 py-1 text-sm gap-2',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      dot = false,
      stylePreset = 'minimal',
      children,
      ...props
    },
    ref
  ) => {
    const tokens = getStylePreset(stylePreset);
    const variants = variantStyles(tokens);

    return (
      <motion.span
        ref={ref}
        className={cn(
          'inline-flex items-center font-medium rounded-full border',
          sizeStyles[size],
          variants[variant],
          variant === 'outline' ? 'border-current' : '',
          className
        )}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={SPRING_BOUNCE}
        {...props}
      >
        {dot && (
          <motion.span
            className={cn(
              'rounded-full',
              size === 'sm' && 'w-1.5 h-1.5',
              size === 'md' && 'w-2 h-2',
              size === 'lg' && 'w-2.5 h-2.5',
              variant === 'success' && 'bg-green-500',
              variant === 'warning' && 'bg-amber-500',
              variant === 'danger' && 'bg-red-500',
              variant === 'info' && 'bg-blue-500',
              variant === 'default' && 'bg-zinc-500',
              variant === 'info' && 'bg-blue-500'
            )}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        {children}
      </motion.span>
    );
  }
);

Badge.displayName = 'Badge';