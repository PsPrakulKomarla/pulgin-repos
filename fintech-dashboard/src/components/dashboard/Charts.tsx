// Chart Components using Recharts
// Financial data visualizations with animations

'use client';

import { useMemo, type FC } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from 'recharts';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

const SPRING_GENTLE = { type: 'spring', stiffness: 180, damping: 24, mass: 1.0 };
const STAGGER_CHILDREN = 0.06;

interface ChartDataPoint {
  name: string;
  [key: string]: string | number;
}

interface ChartProps {
  data: ChartDataPoint[];
  width?: number;
  height?: number;
  className?: string;
  stylePreset?: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
  title?: string;
  subtitle?: string;
  dataKey?: string;
  name?: string;
  colorIndex?: number;
}

const CHART_COLORS = {
  minimal: ['#0066cc', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
  origin: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4'],
  enterprise: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
  glow: ['#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#a855f7', '#ec4899'],
  ios: ['#007aff', '#34c759', '#ff9f0a', '#ff3b30', '#af52de', '#5ac8fa'],
  brutalist: ['#000000', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
};

const CHART_COLORS_DARK = {
  minimal: ['#3b82f6', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#22d3ee'],
  origin: ['#6366f1', '#34d399', '#fbbf24', '#f87171', '#f472b6', '#22d3ee'],
  enterprise: ['#60a5fa', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#22d3ee'],
  glow: ['#22d3ee', '#34d399', '#fbbf24', '#f87171', '#c084fc', '#f472b6'],
  ios: ['#007aff', '#34c759', '#ff9f0a', '#ff3b30', '#af52de', '#5ac8fa'],
  brutalist: ['#ffffff', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#22d3ee'],
};

function getChartColors(preset: string, isDark: boolean) {
  return isDark ? CHART_COLORS_DARK[preset as keyof typeof CHART_COLORS_DARK] || CHART_COLORS_DARK.minimal : CHART_COLORS[preset as keyof typeof CHART_COLORS] || CHART_COLORS.minimal;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string; dataKey: string }>; label?: string }) {
  if (!active || !payload?.length) return null;

  return (
    <motion.div
      className="bg-zinc-950 dark:bg-white rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-800 p-3 min-w-[160px]"
      initial={{ opacity: 0, scale: 0.95, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={SPRING_GENTLE}
    >
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">{label}</p>
      {payload.map((entry, index) => (
        <motion.div
          key={`${entry.dataKey}-${index}`}
          className="flex items-center gap-2 text-sm"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...SPRING_GENTLE, delay: index * STAGGER_CHILDREN }}
        >
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-zinc-950 dark:text-zinc-100">{entry.name}:</span>
          <span className="font-medium text-zinc-950 dark:text-zinc-100">{entry.value.toLocaleString()}</span>
        </motion.div>
      ))}
    </motion.div>
  );
}

export function LineChartComponent({
  data,
  width = 400,
  height = 300,
  className,
  stylePreset = 'minimal',
  title,
  subtitle,
  dataKey = 'value',
  name = 'Value',
  colorIndex = 0,
}: ChartProps) {
  const tokens = getStylePreset(stylePreset);
  const colors = getChartColors(stylePreset, false);
  const color = colors[colorIndex % colors.length];

  return (
    <Card className={cn(className)} stylePreset={stylePreset}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {subtitle && <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{subtitle}</p>}
      </CardHeader>
      <CardContent>
        <div style={{ width, height }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={tokens.border} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: tokens.textMuted, fontSize: 11 }}
                axisLine={{ stroke: tokens.border }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: tokens.textMuted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                orientation="right"
                width={50}
                padding={{ top: 20, bottom: 20 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey={dataKey}
                name={name}
                stroke={color}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 6, fill: color, strokeWidth: 2 }}
                animationDuration={1000}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function AreaChartComponent({
  data,
  width = 400,
  height = 300,
  className,
  stylePreset = 'minimal',
  title,
  subtitle,
  dataKey = 'value',
  name = 'Value',
  colorIndex = 0,
}: ChartProps) {
  const tokens = getStylePreset(stylePreset);
  const colors = getChartColors(stylePreset, false);
  const color = colors[colorIndex % colors.length];

  return (
    <Card className={cn(className)} stylePreset={stylePreset}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {subtitle && <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{subtitle}</p>}
      </CardHeader>
      <CardContent>
        <div style={{ width, height }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={tokens.border} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: tokens.textMuted, fontSize: 11 }}
                axisLine={{ stroke: tokens.border }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: tokens.textMuted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                orientation="right"
                width={50}
                padding={{ top: 20, bottom: 20 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey={dataKey}
                name={name}
                stroke={color}
                strokeWidth={2}
                fill={color}
                fillOpacity={0.15}
                animationDuration={1000}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function BarChartComponent({
  data,
  width = 400,
  height = 300,
  className,
  stylePreset = 'minimal',
  title,
  subtitle,
  dataKey = 'value',
  name = 'Value',
  colorIndex = 0,
}: ChartProps) {
  const tokens = getStylePreset(stylePreset);
  const colors = getChartColors(stylePreset, false);
  const color = colors[colorIndex % colors.length];

  return (
    <Card className={cn(className)} stylePreset={stylePreset}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {subtitle && <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{subtitle}</p>}
      </CardHeader>
      <CardContent>
        <div style={{ width, height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={tokens.border} horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: tokens.textMuted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: tokens.textMuted, fontSize: 11 }}
                axisLine={{ stroke: tokens.border }}
                tickLine={false}
                width={100}
                padding={{ top: 10, bottom: 10 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey={dataKey}
                name={name}
                fill={color}
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
                animationDuration={800}
                animationEasing="ease-out"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function PieChartComponent({
  data,
  width = 300,
  height = 300,
  className,
  stylePreset = 'minimal',
  title,
  subtitle,
  dataKey = 'value',
  nameKey = 'name',
  innerRadius = 60,
}: ChartProps & { innerRadius?: number; nameKey?: string }) {
  const tokens = getStylePreset(stylePreset);
  const colors = getChartColors(stylePreset, false);

  const COLORS = ['primary', 'secondary', 'tertiary', 'quaternary', 'quinary', 'senary'] as const;

  return (
    <Card className={cn(className)} stylePreset={stylePreset}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {subtitle && <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{subtitle}</p>}
      </CardHeader>
      <CardContent>
        <div style={{ width, height }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={innerRadius}
                outerRadius={100}
                paddingAngle={2}
                dataKey={dataKey}
                nameKey={nameKey}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function NetWorthChart({
  data,
  width = 600,
  height = 300,
  className,
  stylePreset = 'minimal',
}: ChartProps) {
  const tokens = getStylePreset(stylePreset);
  const colors = getChartColors(stylePreset, false);

  return (
    <Card className={cn(className)} stylePreset={stylePreset}>
      <CardHeader>
        <CardTitle>Net Worth Trend</CardTitle>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Monthly net worth progression</p>
      </CardHeader>
      <CardContent>
        <div style={{ width, height }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={tokens.border} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: tokens.textMuted, fontSize: 11 }}
                axisLine={{ stroke: tokens.border }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: tokens.textMuted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                orientation="right"
                width={60}
                padding={{ top: 20, bottom: 20 }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="netWorth"
                stroke={colors[0]}
                strokeWidth={2.5}
                fill={colors[0]}
                fillOpacity={0.15}
                animationDuration={1000}
                animationEasing="ease-out"
              />
              <Line
                type="monotone"
                dataKey="investments"
                stroke={colors[1]}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                animationDuration={1000}
                animationEasing="ease-out"
              />
              <Line
                type="monotone"
                dataKey="cash"
                stroke={colors[2]}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                animationDuration={1000}
                animationEasing="ease-out"
              />
              <Legend
                layout="horizontal"
                align="center"
                verticalAlign="bottom"
                iconType="line"
                formatter={(name) => name === 'netWorth' ? 'Net Worth' : name === 'investments' ? 'Investments' : 'Cash'}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

// Mock chart data generators
export function generateNetWorthData(months = 12) {
  const data = [];
  let netWorth = 150000;
  let investments = 80000;
  let cash = 70000;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = 0; i < months; i++) {
    netWorth += (Math.random() - 0.3) * 5000;
    investments += (Math.random() - 0.4) * 4000;
    cash = netWorth - investments;

    data.push({
      name: monthNames[i % 12],
      netWorth: Math.max(0, Math.round(netWorth)),
      investments: Math.max(0, Math.round(investments)),
      cash: Math.max(0, Math.round(cash)),
    });
  }
  return data;
}

export function generateSpendingData(categories = 6) {
  const names = ['Housing', 'Food', 'Transport', 'Utilities', 'Entertainment', 'Health', 'Shopping', 'Education', 'Insurance', 'Other'];
  return names.slice(0, categories).map((name, i) => ({
    name,
    value: Math.round((Math.random() * 50 + 10) * 100),
  }));
}

export function generateMonthlyCashFlow(months = 12) {
  const data = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = 0; i < months; i++) {
    const income = Math.round(5000 + Math.random() * 5000);
    const expenses = Math.round(3000 + Math.random() * 4000);
    data.push({
      name: monthNames[i % 12],
      income,
      expenses,
      net: income - expenses,
    });
  }
  return data;
}

export function generateInvestmentPerformance(months = 12) {
  const data = [];
  let value = 100000;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = 0; i < months; i++) {
    value *= 1 + (Math.random() - 0.4) * 0.05;
    data.push({
      name: monthNames[i % 12],
      value: Math.round(value),
    });
  }
  return data;
}