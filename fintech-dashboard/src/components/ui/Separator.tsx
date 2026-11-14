// Separator Component
// Visual divider with orientation and decorative variants

'use client';

import { forwardRef, type Ref } from 'react';
import { motion, type Transition, type HTMLMotionProps } from 'motion/react';
import { cn } from '@/lib/utils';

const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };

export interface SeparatorProps extends Omit<HTMLMotionProps<'div'>, 'ref'> {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
  variant?: 'default' | 'dashed' | 'dotted' | 'gradient';
}

export const Separator = forwardRef<HTMLDivElement, SeparatorProps>(
  (
    {
      className,
      orientation = 'horizontal',
      decorative = false,
      variant = 'default',
      ...props
    },
    ref
  ) => {
    const baseStyles = cn(
      'bg-zinc-200 dark:bg-zinc-800',
      orientation === 'horizontal' ? 'w-full h-px' : 'h-full w-px',
      className
    );

    const variantStyles = {
      default: '',
      dashed: 'border-t-[1px] border-dashed border-zinc-200 dark:border-zinc-800 bg-transparent',
      dotted: 'border-t-[1px] border-dotted border-zinc-200 dark:border-zinc-800 bg-transparent',
      gradient: 'bg-gradient-to-r from-transparent via-zinc-300 dark:via-zinc-700 to-transparent',
    };

    return (
      <motion.div
        ref={ref}
        className={cn(baseStyles, variantStyles[variant])}
        role={decorative ? 'none' : 'separator'}
        aria-orientation={orientation}
        initial={{ opacity: 0, scaleX: orientation === 'horizontal' ? 0 : 1, scaleY: orientation === 'vertical' ? 0 : 1 }}
        animate={{ opacity: 1, scaleX: 1, scaleY: 1 }}
        transition={TRANSITION_FAST}
        {...props}
      />
    );
  }
);

Separator.displayName = 'Separator';