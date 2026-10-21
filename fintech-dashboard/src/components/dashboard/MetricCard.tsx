// MetricCard Component
// KPI stat card with animated SVG sparkline charts, delta badges, and multi-style preset support

'use client';

import { forwardRef, type HTMLAttributes, type Ref, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';
import { formatCurrency, formatNumber, getChangeColor, getChangeIcon } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const SPRING_GENTLE = { type: 'spring', stiffness: 180, damping: 24, mass: 1.0 };
const SPRING_BOUNCE = { type: 'spring', stiffness: 300, damping: 18, mass: 0.8 };
const TRANSITION_NORMAL = { duration: 0.25, ease: [0.16, 1, 0.3, 1] };
const STAGGER_CHILDREN = 0.06;

export interface MetricCardProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  sparkline?: number[];
  trend?: 'up' | 'down' | 'neutral';
  format?: 'currency' | 'number' | 'percent';
  icon?: ReactNode;
  stylePreset?: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
  loading?: boolean;
}

const formatters = {
  currency: (value: string | number) =>
    typeof value === 'number' ? formatCurrency(value) : value,
  number: (value: string | number) =>
    typeof value === 'number' ? formatNumber(value) : value,
  percent: (value: string | number) =>
    typeof value === 'number' ? `${value.toFixed(1)}%` : value,
};

function Sparkline({ data, color, strokeWidth = 2 }: { data: number[]; color: string; strokeWidth?: number }) {
  if (!data.length) return null;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - ((value - Math.min(...data)) / (Math.max(...data) - Math.min(...data) || 1)) * 100;
    return `${x},${y}`;
  }).join(' ');

  const min = Math.min(...data);
  const max = Math.max(...data);
  const isPositive = data[data.length - 1] >= data[0];

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sparkline-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color} stopOpacity="0.1" />
          <stop offset="100%" stopColor={color} stopOpacity="0.4" />
        </linearGradient>
      </defs>
      {/* Area fill */}
      <path
        d={`M${points[0]?.split(',')[0] || 0},100 L${points} L100,100 Z`}
        fill="url(#sparkline-gradient)"
        opacity={0.3}
      />
      {/* Line */}
      <motion.path
        d={`M${points}`}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      />
      {/* End dot */}
      <motion.circle
        cx={points.split(' ').pop()?.split(',')[0] || 50}
        cy={points.split(' ').pop()?.split(',')[1] || 50}
        r={3}
        fill={color}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...SPRING_BOUNCE, delay: 1.2 }}
      />
    </svg>
  );
}

export const MetricCard = forwardRef<HTMLDivElement, MetricCardProps>(
  (
    {
      className,
      title,
      value,
      change,
      changeLabel,
      sparkline,
      trend = 'neutral',
      format = 'currency',
      icon,
      stylePreset = 'minimal',
      loading = false,
      ...props
    },
    ref
  ) => {
    const tokens = getStylePreset(stylePreset);
    const formattedValue = formatters[format](value);
    const changeColor = getChangeColor(change ?? 0);
    const changeIcon = getChangeIcon(change ?? 0);

    const changeColors = {
      success: 'text-green-600 dark:text-green-400',
      danger: 'text-red-600 dark:text-red-400',
      neutral: 'text-zinc-500 dark:text-zinc-400',
    };

    const sparklineColors = {
      success: '#10b981',
      danger: '#ef4444',
      neutral: '#6b7280',
    };

    if (loading) {
      return (
        <motion.div
          ref={ref}
          className={cn(tokens.card, tokens.cardBorder, tokens.radius, tokens.shadow, 'p-6', className)}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TRANSITION_NORMAL}
          {...props}
        >
          <div className="space-y-3">
            <motion.div className="h-4 w-1/4 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
            <motion.div className="h-8 w-1/2 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
            <motion.div className="h-20 w-full bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
          </div>
        </motion.div>
      );
    }

    return (
      <motion.div
        ref={ref}
        className={cn(
          tokens.card,
          tokens.cardBorder,
          tokens.radius,
          tokens.shadow,
          tokens.transition,
          'p-6',
          className
        )}
        whileHover={{ y: -2 }}
        transition={SPRING_GENTLE}
        {...props}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <motion.p
              className="text-sm font-medium text-zinc-500 dark:text-zinc-400 truncate"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...TRANSITION_NORMAL, delay: 0.05 }}
            >
              {title}
            </motion.p>
            <motion.p
              className={cn(
                'text-3xl font-semibold tracking-tight truncate mt-1',
                tokens.textPrimary
              )}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...TRANSITION_NORMAL, delay: 0.1 }}
            >
              {formattedValue}
            </motion.p>
            {sparkline && sparkline.length > 1 && (
              <motion.div
                className="mt-3 h-16 w-full"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...TRANSITION_NORMAL, delay: 0.2 }}
              >
                <Sparkline data={sparkline} color={sparklineColors[changeColor]} strokeWidth={2.5} />
              </motion.div>
            )}
          </div>
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            {icon && (
              <motion.div
                className={cn('p-2 rounded-lg', tokens.accentMuted, tokens.accentText)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ ...SPRING_GENTLE, delay: 0.15 }}
              >
                {icon}
              </motion.div>
            )}
            {(change !== undefined && change !== 0) && (
              <motion.div
                className={cn(
                  'flex items-center gap-1 text-sm font-medium',
                  changeColors[changeColor]
                )}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...TRANSITION_NORMAL, delay: 0.15 }}
              >
                {changeIcon === 'trending-up' && <TrendingUp className="w-4 h-4" />}
                {changeIcon === 'trending-down' && <TrendingDown className="w-4 h-4" />}
                {changeIcon === 'minus' && <Minus className="w-4 h-4" />}
                <span>{change > 0 ? '+' : ''}{change.toFixed(1)}%</span>
                {changeLabel && <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">{changeLabel}</span>}
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    );
  }
);

MetricCard.displayName = 'MetricCard';