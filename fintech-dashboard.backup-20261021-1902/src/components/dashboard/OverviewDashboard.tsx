// Overview Dashboard Page
// Main dashboard view with KPIs, charts, and recent transactions

'use client';

import { useEffect } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { useDashboardStore } from '@/store/dashboard';
import { mockTransactions, mockAccounts, mockInvestments, mockBudgets, mockKPIs, generateNetWorthData, generateMonthlyCashFlow, generateSpendingData } from '@/data/mockData';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { DataTable } from '@/components/dashboard/DataTable';
import { NetWorthChart, BarChartComponent, PieChartComponent } from '@/components/dashboard/Charts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/Select';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/DropdownMenu';
import { Tooltip } from '@/components/ui/Tooltip';
import { ChevronDown, Plus, Filter, Download, Eye, Edit, Trash2, MoreHorizontal, ArrowUpRight, ArrowDownLeft, DollarSign, CreditCard, TrendingUp, PieChart, Wallet, AlertTriangle, CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';
import { formatCurrency, formatNumber, getChangeColor, getChangeIcon } from '@/lib/utils';
import { TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, Minus as MinusIcon } from 'lucide-react';

const SPRING_GENTLE = { type: 'spring', stiffness: 180, damping: 24, mass: 1.0 };
const TRANSITION_FAST = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };
const STAGGER_CHILDREN = 0.06;

export function OverviewDashboard() {
  const {
    setTransactions,
    setAccounts,
    setInvestments,
    setBudgets,
    setKPIs,
    setLoading,
    filters,
    getFilteredTransactions,
    activeTab,
    setActiveTab,
  } = useDashboardStore();

  // Initialize mock data on mount
  useEffect(() => {
    setLoading(true);
    setTransactions(mockTransactions);
    setAccounts(mockAccounts);
    setInvestments(mockInvestments);
    setBudgets(mockBudgets);
    setKPIs(mockKPIs);
    setLoading(false);
  }, [setTransactions, setAccounts, setInvestments, setBudgets, setKPIs, setLoading]);

  const filteredTransactions = getFilteredTransactions();
  const netWorthData = generateNetWorthData(12);
  const cashFlowData = generateMonthlyCashFlow(12);
  const spendingData = generateSpendingData(6);

  const totalBalance = mockAccounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalInvestments = mockInvestments.reduce((sum, inv) => sum + inv.value, 0);
  const netWorth = totalBalance + totalInvestments;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Page Header */}
      <motion.div
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...TRANSITION_FAST, delay: 0.1 }}
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Dashboard
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">
            Overview of your financial health and recent activity
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Tooltip content="Export data" side="bottom">
            <Button variant="outline" size="sm" className="gap-1">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          </Tooltip>
          <Tooltip content="Add transaction" side="bottom">
            <Button size="sm" className="gap-1">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Transaction</span>
            </Button>
          </Tooltip>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      >
        {mockKPIs.map((kpi, index) => (
          <MetricCard
            key={kpi.id}
            title={kpi.label}
            value={kpi.value}
            change={kpi.change}
            changeLabel={kpi.changeLabel}
            sparkline={kpi.sparkline}
            trend={kpi.trend}
            format={kpi.format}
            index={index}
          />
        ))}
      </motion.div>

      {/* Charts Row */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      >
        <motion.div className="lg:col-span-2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <NetWorthChart data={netWorthData} height={350} />
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <PieChartComponent
            data={spendingData}
            title="Spending by Category"
            subtitle="Current month breakdown"
            height={350}
          />
        </motion.div>
      </motion.div>

      {/* Cash Flow & Budgets Row */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
      >
        <BarChartComponent
          data={cashFlowData.map(d => ({ name: d.name, income: d.income, expenses: d.expenses }))}
          title="Monthly Cash Flow"
          subtitle="Income vs Expenses"
          height={350}
          dataKey="income"
          name="Income"
        />
        <Card>
          <CardHeader>
            <CardTitle>Budget Overview</CardTitle>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Monthly budget tracking</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockBudgets.slice(0, 6).map((budget) => {
                const percentage = budget.budgeted > 0 ? (budget.spent / budget.budgeted) * 100 : 0;
                const isOver = percentage > 100;
                const isNear = percentage > 80 && percentage <= 100;

                return (
                  <motion.div
                    key={budget.id}
                    className="space-y-2"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', `bg-${budget.color}/10`, `text-${budget.color}`)}>
                          <span className="text-sm">{budget.icon}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-zinc-950 dark:text-white">{budget.name}</p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {formatCurrency(budget.spent)} / {formatCurrency(budget.budgeted)}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={isOver ? 'danger' : isNear ? 'warning' : 'success'}
                        size="sm"
                      >
                        {percentage.toFixed(0)}%
                      </Badge>
                    </div>
                    <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        className={cn(
                          'h-full rounded-full transition-all duration-500 ease-out',
                          isOver ? 'bg-red-500' : isNear ? 'bg-amber-500' : `bg-${budget.color}`
                        )}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(percentage, 100)}%` }}
                        transition={{ duration: 800, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Transactions Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Recent Transactions</CardTitle>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Tooltip content="Filter transactions" side="bottom">
                  <Button variant="outline" size="sm" className="gap-1">
                    <Filter className="w-4 h-4" />
                    <span className="hidden sm:inline">Filters</span>
                  </Button>
                </Tooltip>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-1">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem inset icon={<Download className="w-4 h-4" />}>
                      Export CSV
                    </DropdownMenuItem>
                    <DropdownMenuItem inset icon={<Eye className="w-4 h-4" />}>
                      View All
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <DataTable
              data={filteredTransactions.slice(0, 50)}
              columns={[
                { key: 'date', header: 'Date', accessor: (row) => row.date, sortable: true, width: '100px' },
                { key: 'description', header: 'Description', accessor: (row) => row.description, sortable: true },
                { key: 'category', header: 'Category', accessor: (row) => (
                  <Badge variant="outline" size="sm">{row.category}</Badge>
                ), sortable: true, width: '130px' },
                { key: 'amount', header: 'Amount', accessor: (row) => (
                  <span className={cn('font-mono font-medium', row.amount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
                    {row.amount >= 0 ? '+' : ''}{formatCurrency(row.amount)}
                  </span>
                ), sortable: true, align: 'right', width: '120px' },
                { key: 'type', header: 'Type', accessor: (row) => (
                  <Badge variant={row.type === 'income' ? 'success' : 'danger'} size="sm">
                    {row.type === 'income' ? 'Income' : 'Expense'}
                  </Badge>
                ), sortable: true, width: '100px' },
                { key: 'status', header: 'Status', accessor: (row) => {
                  const statusIcons = {
                    completed: <CheckCircle2 className="w-3 h-3 text-green-500" />,
                    pending: <Clock className="w-3 h-3 text-amber-500" />,
                    failed: <XCircle className="w-3 h-3 text-red-500" />,
                  };
                  return (
                    <span className="flex items-center gap-1.5 text-sm">
                      {statusIcons[row.status]}
                      <span className={cn(
                        'capitalize',
                        row.status === 'completed' && 'text-green-600 dark:text-green-400',
                        row.status === 'pending' && 'text-amber-600 dark:text-amber-400',
                        row.status === 'failed' && 'text-red-600 dark:text-red-400'
                      )}>
                        {row.status}
                      </span>
                    </span>
                  );
                }, sortable: true, width: '100px' },
                { key: 'account', header: 'Account', accessor: (row) => row.account, sortable: true, width: '150px' },
              ]}
              keyAccessor={(row) => row.id}
              selectable
              stylePreset="minimal"
              rowActions={(row) => (
                <>
                  <DropdownMenuItem inset icon={<Eye className="w-4 h-4" />} onClick={() => console.log('View', row.id)}>
                    View Details
                  </DropdownMenuItem>
                  <DropdownMenuItem inset icon={<Edit className="w-4 h-4" />} onClick={() => console.log('Edit', row.id)}>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem inset icon={<Trash2 className="w-4 h-4" />} destructive onClick={() => console.log('Delete', row.id)}>
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            />
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}