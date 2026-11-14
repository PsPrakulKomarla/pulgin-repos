// Avatar Component
// User avatar with fallback initials and status indicator

'use client';

import { forwardRef, type Ref } from 'react';
import { motion, type Transition, type HTMLMotionProps } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';

const SPRING_BOUNCE: Transition = { type: 'spring', stiffness: 300, damping: 18, mass: 0.8 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };

export interface AvatarProps extends Omit<HTMLMotionProps<'div'>, 'ref'> {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'away' | 'busy' | 'offline';
  stylePreset?: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
}

const sizeStyles = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const statusSizeStyles = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
};

const statusColors = {
  online: 'bg-green-500',
  away: 'bg-amber-500',
  busy: 'bg-red-500',
  offline: 'bg-zinc-400',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      className,
      src,
      alt,
      name,
      size = 'md',
      status,
      stylePreset = 'minimal',
      ...props
    },
    ref
  ) => {
    const tokens = getStylePreset(stylePreset);
    const showStatus = Boolean(status);

    return (
      <motion.div
        ref={ref}
        className={cn('relative inline-flex shrink-0', className)}
        {...props}
      >
        <motion.div
          className={cn(
            'relative inline-block overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800',
            sizeStyles[size],
            'ring-2 ring-white dark:ring-zinc-950'
          )}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={SPRING_BOUNCE}
        >
          {src ? (
            <img
              src={src}
              alt={alt || name || 'Avatar'}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : name ? (
            <div className="w-full h-full flex items-center justify-center font-medium text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800">
              {getInitials(name)}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800">
              <svg className="w-1/2 h-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          )}
        </motion.div>

        {showStatus && (
          <motion.span
            className={cn(
              'absolute bottom-0 right-0 rounded-full border-2 border-white dark:border-zinc-950',
              statusSizeStyles[size],
              statusColors[status!]
            )}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={SPRING_BOUNCE}
          />
        )}
      </motion.div>
    );
  }
);

Avatar.displayName = 'Avatar';

export const AvatarGroup = forwardRef<HTMLDivElement, Omit<HTMLMotionProps<'div'>, 'ref'> & { max?: number; size?: AvatarProps['size']; }>(
  ({ className, max = 5, size = 'md', children, ...props }, ref) => {
    const childrenArray = Array.isArray(children) ? children : [children];
    const visibleChildren = childrenArray.slice(0, max);
    const remainingCount = childrenArray.length - max;

    return (
      <motion.div
        ref={ref}
        className={cn('flex -space-x-2', className)}
        {...props}
      >
        {visibleChildren.map((child, index) => (
          <motion.div
            key={index}
            className="relative z-10"
            style={{ zIndex: max - index }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...TRANSITION_FAST, delay: index * 0.05 }}
          >
            {child}
          </motion.div>
        ))}
        {remainingCount > 0 && (
          <motion.div
            className={cn(
              'flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-medium border-2 border-white dark:border-zinc-950',
              sizeStyles[size]
            )}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRING_BOUNCE, delay: max * 0.05 }}
          >
            +{remainingCount}
          </motion.div>
        )}
      </motion.div>
    );
  }
);

AvatarGroup.displayName = 'AvatarGroup';