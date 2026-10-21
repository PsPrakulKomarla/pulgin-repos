// Dashboard Store - Zustand
// Global state for dashboard interactions, filters, and UI state

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  status: 'completed' | 'pending' | 'failed';
  account: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'investment' | 'credit';
  balance: number;
  currency: string;
  institution: string;
}

export interface Investment {
  id: string;
  symbol: string;
  name: string;
  shares: number;
  currentPrice: number;
  costBasis: number;
  value: number;
  change: number;
  changePercent: number;
  sector: string;
}

export interface BudgetCategory {
  id: string;
  name: string;
  budgeted: number;
  spent: number;
  color: string;
  icon: string;
}

export interface KPIMetric {
  id: string;
  label: string;
  value: string;
  change: number;
  changeLabel: string;
  sparkline: number[];
  trend: 'up' | 'down' | 'neutral';
  format: 'currency' | 'number' | 'percent';
}

export interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export interface DashboardFilters {
  dateRange: DateRange;
  accounts: string[];
  categories: string[];
  transactionTypes: ('income' | 'expense')[];
  searchQuery: string;
}

interface DashboardState {
  // Data
  transactions: Transaction[];
  accounts: Account[];
  investments: Investment[];
  budgets: BudgetCategory[];
  kpis: KPIMetric[];

  // Filters
  filters: DashboardFilters;

  // UI State
  sidebarOpen: boolean;
  activeTab: string;
  selectedTransactions: string[];
  isLoading: boolean;
  theme: 'light' | 'dark' | 'system';

  // Actions
  setTransactions: (transactions: Transaction[]) => void;
  setAccounts: (accounts: Account[]) => void;
  setInvestments: (investments: Investment[]) => void;
  setBudgets: (budgets: BudgetCategory[]) => void;
  setKPIs: (kpis: KPIMetric[]) => void;

  setFilters: (filters: Partial<DashboardFilters>) => void;
  resetFilters: () => void;

  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setActiveTab: (tab: string) => void;
  setSelectedTransactions: (ids: string[]) => void;
  toggleTransactionSelection: (id: string) => void;
  clearSelection: () => void;

  setLoading: (loading: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;

  // Computed
  getFilteredTransactions: () => Transaction[];
  getTotalBalance: () => number;
  getNetWorth: () => number;
}

const defaultFilters: DashboardFilters = {
  dateRange: { from: undefined, to: undefined },
  accounts: [],
  categories: [],
  transactionTypes: ['income', 'expense'],
  searchQuery: '',
};

export const useDashboardStore = create<DashboardState>()(
  subscribeWithSelector((set, get) => ({
    // Initial data
    transactions: [],
    accounts: [],
    investments: [],
    budgets: [],
    kpis: [],

    filters: defaultFilters,

    sidebarOpen: true,
    activeTab: 'overview',
    selectedTransactions: [],
    isLoading: false,
    theme: 'system',

    // Data setters
    setTransactions: (transactions) => set({ transactions }),
    setAccounts: (accounts) => set({ accounts }),
    setInvestments: (investments) => set({ investments }),
    setBudgets: (budgets) => set({ budgets }),
    setKPIs: (kpis) => set({ kpis }),

    // Filter actions
    setFilters: (newFilters) =>
      set((state) => ({
        filters: { ...state.filters, ...newFilters },
      })),
    resetFilters: () => set({ filters: defaultFilters }),

    // UI actions
    setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    setActiveTab: (activeTab) => set({ activeTab }),
    setSelectedTransactions: (selectedTransactions) => set({ selectedTransactions }),
    toggleTransactionSelection: (id) =>
      set((state) => ({
        selectedTransactions: state.selectedTransactions.includes(id)
          ? state.selectedTransactions.filter((tid) => tid !== id)
          : [...state.selectedTransactions, id],
      })),
    clearSelection: () => set({ selectedTransactions: [] }),

    setLoading: (isLoading) => set({ isLoading }),
    setTheme: (theme) => set({ theme }),

    // Computed getters
    getFilteredTransactions: () => {
      const { transactions, filters } = get();
      let result = [...transactions];

      // Date range filter
      if (filters.dateRange.from) {
        result = result.filter((t) => new Date(t.date) >= filters.dateRange.from!);
      }
      if (filters.dateRange.to) {
        result = result.filter((t) => new Date(t.date) <= filters.dateRange.to!);
      }

      // Account filter
      if (filters.accounts.length > 0) {
        result = result.filter((t) => filters.accounts.includes(t.account));
      }

      // Category filter
      if (filters.categories.length > 0) {
        result = result.filter((t) => filters.categories.includes(t.category));
      }

      // Transaction type filter
      if (filters.transactionTypes.length > 0) {
        result = result.filter((t) => filters.transactionTypes.includes(t.type));
      }

      // Search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        result = result.filter(
          (t) =>
            t.description.toLowerCase().includes(query) ||
            t.category.toLowerCase().includes(query) ||
            t.account.toLowerCase().includes(query)
        );
      }

      return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },

    getTotalBalance: () => {
      const { accounts } = get();
      return accounts.reduce((sum, acc) => sum + acc.balance, 0);
    },

    getNetWorth: () => {
      const { accounts, investments } = get();
      const cashBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
      const investmentValue = investments.reduce((sum, inv) => sum + inv.value, 0);
      return cashBalance + investmentValue;
    },
  }))
);