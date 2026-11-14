// Tabs Component
// Pill, segment or underline tabs with spring layoutId indicator

'use client';

import * as React from 'react';
import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence, type Transition, type HTMLMotionProps } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';

const SPRING_LAYOUT: Transition = { type: 'spring', stiffness: 360, damping: 32, mass: 0.6 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };
const SPRING_PRESS: Transition = { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 };

interface TabsProps {
  children: ReactNode;
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  variant?: 'pills' | 'underline' | 'segments';
  className?: string;
}

interface TabsListProps {
  children: ReactNode;
  className?: string;
}

interface TabsTriggerProps extends Omit<HTMLMotionProps<'button'>, 'ref'> {
  value: string;
  disabled?: boolean;
  className?: string;
}

interface TabsContentProps {
  children: ReactNode;
  value: string;
  className?: string;
}

const TabsContext = React.createContext<{
  value: string;
  onValueChange: (value: string) => void;
  variant: 'pills' | 'underline' | 'segments';
} | null>(null);

function useTabs() {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within Tabs');
  }
  return context;
}

export function Tabs({
  children,
  defaultValue,
  value: controlledValue,
  onValueChange,
  variant = 'pills',
  className,
}: TabsProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;

  const handleValueChange = (newValue: string) => {
    if (!isControlled) setUncontrolledValue(newValue);
    onValueChange?.(newValue);
  };

  return (
    <TabsContext.Provider value={{ value, onValueChange: handleValueChange, variant }}>
      <div className={cn(className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className }: TabsListProps) {
  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={cn(
        'flex gap-1',
        className
      )}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  disabled,
  children,
  className,
  ...props
}: TabsTriggerProps) {
  const { value: selectedValue, onValueChange, variant } = useTabs();
  const isSelected = value === selectedValue;
  const tokens = getStylePreset('minimal');

  const variantStyles = {
    pills: cn(
      'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
      isSelected
        ? `${tokens.accentMuted} ${tokens.accentText} shadow-sm`
        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
    ),
    underline: cn(
      'px-4 py-2 border-b-2 text-sm font-medium transition-all duration-200',
      isSelected
        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
        : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
    ),
    segments: cn(
      'px-4 py-2 text-sm font-medium transition-all duration-200',
      isSelected
        ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950'
        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
    ),
  };

  return (
    <motion.button
      role="tab"
      aria-selected={isSelected}
      aria-controls={`panel-${value}`}
      id={`tab-${value}`}
      value={value}
      onClick={() => !disabled && onValueChange(value)}
      disabled={disabled}
      className={cn(variantStyles[variant], className)}
      whileTap={{ scale: 0.98 }}
      transition={SPRING_PRESS}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function TabsContent({ value, children, className }: TabsContentProps) {
  const { value: selectedValue } = useTabs();
  const isSelected = value === selectedValue;

  return (
    <AnimatePresence mode="popLayout">
      {isSelected && (
        <motion.div
          role="tabpanel"
          id={`panel-${value}`}
          aria-labelledby={`tab-${value}`}
          className={cn('mt-4', className)}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={TRANSITION_FAST}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}