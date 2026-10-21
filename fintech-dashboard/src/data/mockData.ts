// Mock Data for Fintech Dashboard
// All data is clearly labeled as mock/sample data

import type { Transaction, Account, Investment, BudgetCategory, KPIMetric } from '@/store/dashboard';

// Mock Transactions
export const mockTransactions: Transaction[] = [
  { id: 'txn_001', date: '2024-12-15', description: 'Salary Deposit', category: 'Income', amount: 8500.00, type: 'income', status: 'completed', account: 'Main Checking' },
  { id: 'txn_002', date: '2024-12-14', description: 'Amazon Purchase', category: 'Shopping', amount: -127.45, type: 'expense', status: 'completed', account: 'Main Checking' },
  { id: 'txn_003', date: '2024-12-13', description: 'Netflix Subscription', category: 'Entertainment', amount: -15.99, type: 'expense', status: 'completed', account: 'Credit Card' },
  { id: 'txn_004', date: '2024-12-12', description: 'Grocery Store', category: 'Food & Dining', amount: -89.32, type: 'expense', status: 'completed', account: 'Main Checking' },
  { id: 'txn_005', date: '2024-12-11', description: 'Freelance Payment', category: 'Income', amount: 2400.00, type: 'income', status: 'completed', account: 'Business Checking' },
  { id: 'txn_006', date: '2024-12-10', description: 'Electric Bill', category: 'Utilities', amount: -145.67, type: 'expense', status: 'completed', account: 'Main Checking' },
  { id: 'txn_007', date: '2024-12-09', description: 'Gas Station', category: 'Transportation', amount: -55.00, type: 'expense', status: 'completed', account: 'Credit Card' },
  { id: 'txn_008', date: '2024-12-08', description: 'Restaurant', category: 'Food & Dining', amount: -78.50, type: 'expense', status: 'pending', account: 'Credit Card' },
  { id: 'txn_009', date: '2024-12-07', description: 'Dividend Payment', category: 'Investments', amount: 234.56, type: 'income', status: 'completed', account: 'Investment Account' },
  { id: 'txn_010', date: '2024-12-06', description: 'Phone Bill', category: 'Utilities', amount: -85.00, type: 'expense', status: 'completed', account: 'Main Checking' },
  { id: 'txn_011', date: '2024-12-05', description: 'Online Course', category: 'Education', amount: -299.00, type: 'expense', status: 'completed', account: 'Credit Card' },
  { id: 'txn_012', date: '2024-12-04', description: 'Insurance Premium', category: 'Insurance', amount: -450.00, type: 'expense', status: 'completed', account: 'Main Checking' },
  { id: 'txn_013', date: '2024-12-03', description: 'Stock Sale', category: 'Investments', amount: 5200.00, type: 'income', status: 'completed', account: 'Investment Account' },
  { id: 'txn_014', date: '2024-12-02', description: 'Coffee Shop', category: 'Food & Dining', amount: -12.50, type: 'expense', status: 'completed', account: 'Credit Card' },
  { id: 'txn_015', date: '2024-12-01', description: 'Rent Payment', category: 'Housing', amount: -2200.00, type: 'expense', status: 'completed', account: 'Main Checking' },
  { id: 'txn_016', date: '2024-11-30', description: 'Gym Membership', category: 'Health & Fitness', amount: -75.00, type: 'expense', status: 'completed', account: 'Main Checking' },
  { id: 'txn_017', date: '2024-11-29', description: 'Uber Ride', category: 'Transportation', amount: -24.80, type: 'expense', status: 'completed', account: 'Credit Card' },
  { id: 'txn_018', date: '2024-11-28', description: 'Consulting Fee', category: 'Income', amount: 3500.00, type: 'income', status: 'pending', account: 'Business Checking' },
  { id: 'txn_019', date: '2024-11-27', description: 'Pharmacy', category: 'Health & Fitness', amount: -38.90, type: 'expense', status: 'completed', account: 'Main Checking' },
  { id: 'txn_020', date: '2024-11-26', description: 'Streaming Services', category: 'Entertainment', amount: -45.99, type: 'expense', status: 'completed', account: 'Credit Card' },
];

// Mock Accounts
export const mockAccounts: Account[] = [
  { id: 'acc_001', name: 'Main Checking', type: 'checking', balance: 12450.75, currency: 'USD', institution: 'Chase Bank' },
  { id: 'acc_002', name: 'High-Yield Savings', type: 'savings', balance: 45800.00, currency: 'USD', institution: 'Marcus by Goldman Sachs' },
  { id: 'acc_003', name: 'Investment Portfolio', type: 'investment', balance: 128750.30, currency: 'USD', institution: 'Vanguard' },
  { id: 'acc_004', name: 'Business Checking', type: 'checking', balance: 8920.50, currency: 'USD', institution: 'Mercury' },
  { id: 'acc_005', name: 'Premium Credit Card', type: 'credit', balance: -2340.80, currency: 'USD', institution: 'American Express' },
];

// Mock Investments
export const mockInvestments: Investment[] = [
  { id: 'inv_001', symbol: 'AAPL', name: 'Apple Inc.', shares: 45, currentPrice: 192.53, costBasis: 175.20, value: 8663.85, change: 2.34, changePercent: 1.23, sector: 'Technology' },
  { id: 'inv_002', symbol: 'MSFT', name: 'Microsoft Corp.', shares: 32, currentPrice: 384.67, costBasis: 340.15, value: 12309.44, change: -1.12, changePercent: -0.29, sector: 'Technology' },
  { id: 'inv_003', symbol: 'GOOGL', name: 'Alphabet Inc.', shares: 28, currentPrice: 142.18, costBasis: 135.80, value: 3981.04, change: 0.87, changePercent: 0.62, sector: 'Technology' },
  { id: 'inv_004', symbol: 'TSLA', name: 'Tesla Inc.', shares: 15, currentPrice: 248.92, costBasis: 220.45, value: 3733.80, change: -3.45, changePercent: -1.37, sector: 'Consumer Discretionary' },
  { id: 'inv_005', symbol: 'NVDA', name: 'NVIDIA Corp.', shares: 22, currentPrice: 485.21, costBasis: 410.30, value: 10674.62, change: 5.67, changePercent: 1.18, sector: 'Technology' },
  { id: 'inv_006', symbol: 'JPM', name: 'JPMorgan Chase', shares: 40, currentPrice: 178.92, costBasis: 165.80, value: 7156.80, change: 1.23, changePercent: 0.69, sector: 'Financial Services' },
  { id: 'inv_007', symbol: 'V', name: 'Visa Inc.', shares: 35, currentPrice: 267.89, costBasis: 245.60, value: 9376.15, change: -0.78, changePercent: -0.29, sector: 'Financial Services' },
  { id: 'inv_008', symbol: 'JNJ', name: 'Johnson & Johnson', shares: 25, currentPrice: 156.78, costBasis: 158.90, value: 3919.50, change: -0.34, changePercent: -0.22, sector: 'Healthcare' },
  { id: 'inv_009', symbol: 'UNH', name: 'UnitedHealth Group', shares: 18, currentPrice: 524.67, costBasis: 498.20, value: 9444.06, change: 2.11, changePercent: 0.40, sector: 'Healthcare' },
  { id: 'inv_010', symbol: 'SPY', name: 'SPDR S&P 500 ETF', shares: 50, currentPrice: 468.23, costBasis: 442.15, value: 23411.50, change: 1.89, changePercent: 0.40, sector: 'ETF' },
];

// Mock Budgets
export const mockBudgets: BudgetCategory[] = [
  { id: 'bud_001', name: 'Housing', budgeted: 2500, spent: 2200, color: '#3b82f6', icon: 'home' },
  { id: 'bud_002', name: 'Food & Dining', budgeted: 800, spent: 645.75, color: '#10b981', icon: 'utensils' },
  { id: 'bud_003', name: 'Transportation', budgeted: 400, spent: 312.50, color: '#f59e0b', icon: 'car' },
  { id: 'bud_004', name: 'Utilities', budgeted: 350, spent: 275.67, color: '#8b5cf6', icon: 'zap' },
  { id: 'bud_005', name: 'Entertainment', budgeted: 200, spent: 189.97, color: '#ec4899', icon: 'film' },
  { id: 'bud_006', name: 'Health & Fitness', budgeted: 150, spent: 113.90, color: '#06b6d4', icon: 'heart-pulse' },
  { id: 'bud_007', name: 'Shopping', budgeted: 300, spent: 127.45, color: '#f97316', icon: 'shopping-bag' },
  { id: 'bud_008', name: 'Education', budgeted: 250, spent: 299.00, color: '#6366f1', icon: 'graduation-cap' },
  { id: 'bud_009', name: 'Insurance', budgeted: 500, spent: 450.00, color: '#14b8a6', icon: 'shield' },
  { id: 'bud_010', name: 'Investments', budgeted: 1000, spent: 1000, color: '#84cc16', icon: 'trending-up' },
];

// Mock KPIs
export const mockKPIs: KPIMetric[] = [
  {
    id: 'kpi_001',
    label: 'Net Worth',
    value: '$226,981',
    change: 12.4,
    changeLabel: 'vs last month',
    sparkline: [185000, 192000, 189000, 198000, 205000, 212000, 226981],
    trend: 'up',
    format: 'currency',
  },
  {
    id: 'kpi_002',
    label: 'Monthly Cash Flow',
    value: '+$3,240',
    change: 8.7,
    changeLabel: 'vs last month',
    sparkline: [1200, 1800, 1500, 2100, 2800, 3100, 3240],
    trend: 'up',
    format: 'currency',
  },
  {
    id: 'kpi_003',
    label: 'Savings Rate',
    value: '34.2%',
    change: -2.1,
    changeLabel: 'vs last month',
    sparkline: [38.5, 36.2, 35.8, 37.1, 34.5, 35.2, 34.2],
    trend: 'down',
    format: 'percent',
  },
  {
    id: 'kpi_004',
    label: 'Investment Return',
    value: '+18.7%',
    change: 3.2,
    changeLabel: 'YTD',
    sparkline: [12.4, 13.8, 14.2, 15.1, 16.3, 17.5, 18.7],
    trend: 'up',
    format: 'percent',
  },
];

// Sparkline data generators
export function generateSparklineData(base: number, volatility: number, points = 30): number[] {
  const data: number[] = [];
  let current = base;
  for (let i = 0; i < points; i++) {
    const change = (Math.random() - 0.5) * volatility * 2;
    current = Math.max(0, current + change);
    data.push(Math.round(current));
  }
  return data;
}

export function generateTransactionSparkline(transactions: Transaction[], days = 30): number[] {
  const dailyTotals: Record<string, number> = {};
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  transactions.forEach((txn) => {
    const date = txn.date.split('T')[0];
    const txnDate = new Date(date);
    if (txnDate >= cutoff) {
      dailyTotals[date] = (dailyTotals[date] || 0) + txn.amount;
    }
  });

  const result: number[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    result.push(dailyTotals[dateStr] || 0);
  }

  return result;
}

// Mock Notifications
export const mockNotifications = [
  {
    id: 'notif_001',
    title: 'Large Transaction Alert',
    message: 'Transaction of $2,400.00 detected on Business Checking',
    time: '2 min ago',
    read: false,
    type: 'warning' as const,
  },
  {
    id: 'notif_002',
    title: 'Budget Warning',
    message: 'Food & Dining budget at 85% ($680/$800)',
    time: '15 min ago',
    read: false,
    type: 'warning' as const,
  },
  {
    id: 'notif_003',
    title: 'Dividend Received',
    message: 'AAPL dividend of $234.56 deposited to Investment Account',
    time: '1 hour ago',
    read: true,
    type: 'success' as const,
  },
  {
    id: 'notif_004',
    title: 'Security Alert',
    message: 'New login from Chrome on Windows detected',
    time: '3 hours ago',
    read: true,
    type: 'info' as const,
  },
  {
    id: 'notif_005',
    title: 'Bill Payment Due',
    message: 'Electric bill of $145.67 due in 2 days',
    time: '5 hours ago',
    read: false,
    type: 'error' as const,
  },
];

// Chart data generators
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

export function generateSpendingData(categories = 6) {
  const names = ['Housing', 'Food', 'Transport', 'Utilities', 'Entertainment', 'Health', 'Shopping', 'Education', 'Insurance', 'Other'];
  return names.slice(0, categories).map((name, i) => ({
    name,
    value: Math.round((Math.random() * 50 + 10) * 100),
  }));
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

// All data is MOCK DATA - not real financial information
export const MOCK_DATA_NOTICE = 'All data shown is sample/mock data for demonstration purposes only.';