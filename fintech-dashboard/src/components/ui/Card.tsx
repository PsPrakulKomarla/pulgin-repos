// Card Component
// Base card with hover elevation and consistent styling

'use client';

import * as React from 'react';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { motion, type Transition } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';
import { extractMotionProps } from '@/lib/motion-utils';

const SPRING_GENTLE: Transition = { type: 'spring', stiffness: 180, damping: 24, mass: 1.0 };
const TRANSITION_NORMAL: Transition = { duration: 0.25, ease: [0.16, 1, 0.3, 1] };

export interface CardProps {
  variant?: 'default' | 'elevated' | 'outlined' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  stylePreset?: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
  children?: ReactNode;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  role?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
}

const paddingStyles = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      padding = 'md',
      hoverable = false,
      stylePreset = 'minimal',
      children,
      ...props
    },
    ref
  ) => {
    const tokens = getStylePreset(stylePreset);

    const baseCard = cn(
      tokens.card,
      tokens.cardBorder,
      tokens.radius,
      tokens.shadow,
      paddingStyles[padding],
      className
    );

    const hoverCard = hoverable
      ? cn(tokens.cardHover, tokens.shadowHover, tokens.transition)
      : '';

    const safeProps = extractMotionProps(props);

    return (
      <motion.div
        ref={ref}
        className={cn(baseCard, hoverCard)}
        whileHover={hoverable ? { y: -2 } : undefined}
        transition={SPRING_GENTLE}
        {...safeProps}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn('mb-4', className)} {...props}>
      {children}
    </div>
  )
);

CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, children, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-lg font-semibold text-zinc-950 dark:text-zinc-50', className)}
      {...props}
    >
      {children}
    </h3>
  )
);

CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className, children, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-sm text-zinc-500 dark:text-zinc-400 mt-1', className)}
      {...props}
    >
      {children}
    </p>
  )
);

CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn('', className)} {...props}>
      {children}
    </div>
  )
);

CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800', className)}
      {...props}
    >
      {children}
    </div>
  )
);

CardFooter.displayName = 'CardFooter';