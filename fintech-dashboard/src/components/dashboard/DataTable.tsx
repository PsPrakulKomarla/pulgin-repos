// DataTable Component
// Virtualized data table with sortable headers, row selection, and animations

'use client';

import { useState, useMemo, type HTMLAttributes, type Ref, forwardRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { SPRING_GENTLE, TRANSITION_FAST, STAGGER_CHILDREN } from '@/lib/ease';
import { getStylePreset } from '@/lib/styles';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Check, CheckCheck2, Search, Filter, MoreHorizontal } from 'lucide-react';
import { Checkbox } from '@/components/ui/Checkbox';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tooltip } from '@/components/ui/Tooltip';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/DropdownMenu';

export interface Column<T> {
  key: string;
  header: string;
  accessor: (row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sticky?: boolean;
}

export interface DataTableProps<T> extends HTMLAttributes<HTMLDivElement> {
  data: T[];
  columns: Column<T>[];
  keyAccessor: (row: T) => string;
  selectable?: boolean;
  onSelectionChange?: (selected: string[]) => void;
  selectedRows?: string[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: string, order: 'asc' | 'desc') => void;
  loading?: boolean;
  emptyMessage?: string;
  rowActions?: (row: T) => React.ReactNode;
  stylePreset?: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
}

function SortIcon({ order }: { order: 'asc' | 'desc' | null }) {
  if (order === 'asc') return <ChevronUp className="w-4 h-4" />;
  if (order === 'desc') return <ChevronDown className="w-4 h-4" />;
  return <div className="w-4 h-4 flex items-center justify-center"><ChevronUp className="w-3 h-3 opacity-30" /><ChevronDown className="w-3 h-3 opacity-30 -mt-1" /></div>;
}

function RowActionsMenu<T>({ row, actions }: { row: T; actions: React.ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px]">
        {actions}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  keyAccessor,
  selectable = false,
  onSelectionChange,
  selectedRows = [],
  sortBy,
  sortOrder = 'asc',
  onSort,
  loading = false,
  emptyMessage = 'No data available',
  rowActions,
  stylePreset = 'minimal',
  className,
  ...props
}: DataTableProps<T>) {
  const tokens = getStylePreset(stylePreset);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const sortedData = useMemo(() => {
    if (!sortBy || !onSort) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (aVal === bVal) return 0;
      const comparison = aVal < bVal ? -1 : 1;
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [data, sortBy, sortOrder]);

  const handleSort = (key: string) => {
    if (!onSort) return;
    const column = columns.find((c) => c.key === key);
    if (!column?.sortable) return;
    onSort(key, sortBy === key && sortOrder === 'asc' ? 'desc' : 'asc');
  };

  const isSelected = (key: string) => selectedRows.includes(key);
  const isAllSelected = data.length > 0 && data.every((row) => isSelected(keyAccessor(row)));
  const isIndeterminate = data.some((row) => isSelected(keyAccessor(row))) && !isAllSelected;

  const toggleSelectAll = () => {
    if (!onSelectionChange) return;
    if (isAllSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(data.map(keyAccessor));
    }
  };

  const toggleRow = (key: string) => {
    if (!onSelectionChange) return;
    onSelectionChange(
      isSelected(key)
        ? selectedRows.filter((k) => k !== key)
        : [...selectedRows, key]
    );
  };

  if (loading) {
    return (
      <div className={cn(tokens.card, tokens.cardBorder, tokens.radius, tokens.shadow, className)}>
        <div className="p-6 space-y-4">
          {[...Array(5)].map((_, i) => (
            <motion.div key={i} className="h-12 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={cn(tokens.card, tokens.cardBorder, tokens.radius, tokens.shadow, className)}>
        <div className="p-12 text-center">
          <Search className="w-12 h-12 mx-auto text-zinc-400 dark:text-zinc-500 mb-4" />
          <p className="text-zinc-500 dark:text-zinc-400">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className={cn(tokens.card, tokens.cardBorder, tokens.radius, tokens.shadow, 'overflow-hidden', className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={TRANSITION_FAST}
      {...props}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse" role="grid">
          <thead className={cn('bg-zinc-50 dark:bg-zinc-900/50', tokens.cardBorder)}>
            <tr>
              {selectable && (
                <th className="w-12 px-4 py-3 text-left">
                  <Checkbox
                    checked={isAllSelected}
                    indeterminate={isIndeterminate}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all rows"
                    className="mx-auto"
                  />
                </th>
              )}
              {columns.map((column, colIndex) => (
                <motion.th
                  key={column.key}
                  className={cn(
                    'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400',
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right',
                    column.sortable && 'cursor-pointer select-none hover:text-zinc-700 dark:hover:text-zinc-200',
                    column.sticky && 'sticky left-0 z-10 bg-zinc-50 dark:bg-zinc-900/50',
                    column.width && `w-[${column.width}]`
                  )}
                  style={{ width: column.width }}
                  onClick={() => column.sortable && handleSort(column.key)}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...TRANSITION_FAST, delay: colIndex * STAGGER_CHILDREN }}
                >
                  <div className="flex items-center gap-2">
                    <span>{column.header}</span>
                    {column.sortable && <SortIcon order={sortBy === column.key ? sortOrder : null} />}
                  </div>
                </motion.th>
              ))}
              {rowActions && (
                <th className="w-12 px-4 py-3 text-right">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout">
              {sortedData.map((row, rowIndex) => {
                const rowKey = keyAccessor(row);
                const isHovered = hoveredRow === rowKey;
                const isRowSelected = isSelected(rowKey);

                return (
                  <motion.tr
                    key={rowKey}
                    className={cn(
                      'border-t',
                      tokens.cardBorder,
                      'transition-colors duration-150',
                      isRowSelected && 'bg-blue-50/50 dark:bg-blue-950/20',
                      isHovered && 'bg-zinc-50 dark:bg-zinc-900/50'
                    )}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ ...TRANSITION_FAST, delay: rowIndex * STAGGER_CHILDREN }}
                    onMouseEnter={() => setHoveredRow(rowKey)}
                    onMouseLeave={() => setHoveredRow(null)}
                  >
                    {selectable && (
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={isRowSelected}
                          onCheckedChange={() => toggleRow(rowKey)}
                          aria-label={`Select row ${rowKey}`}
                          className="mx-auto"
                        />
                      </td>
                    )}
                    {columns.map((column, colIndex) => (
                      <motion.td
                        key={column.key}
                        className={cn(
                          'px-4 py-3 text-sm text-zinc-950 dark:text-zinc-100',
                          column.align === 'center' && 'text-center',
                          column.align === 'right' && 'text-right',
                          column.sticky && 'sticky left-0 z-10 bg-white dark:bg-zinc-950'
                        )}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ ...TRANSITION_FAST, delay: (rowIndex * columns.length + colIndex) * STAGGER_CHILDREN / 10 }}
                      >
                        {column.accessor(row)}
                      </motion.td>
                    ))}
                    {rowActions && (
                      <td className="px-4 py-3 text-right">
                        <RowActionsMenu row={row} actions={rowActions(row)} />
                      </td>
                    )}
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}