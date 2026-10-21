// Main Dashboard Page
// Entry point for the fintech dashboard (FinFlow)

'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { OverviewDashboard } from '@/components/dashboard/OverviewDashboard';
import { mockTransactions, mockAccounts, mockInvestments, mockBudgets, mockKPIs, mockNotifications } from '@/data/mockData';
import { useDashboardStore } from '@/store/dashboard';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { setTransactions, setAccounts, setInvestments, setBudgets, setKPIs } = useDashboardStore();

  // Initialize data on mount
  useEffect(() => {
    setTransactions(mockTransactions);
    setAccounts(mockAccounts);
    setInvestments(mockInvestments);
    setBudgets(mockBudgets);
    setKPIs(mockKPIs);
  }, [setTransactions, setAccounts, setInvestments, setBudgets, setKPIs]);

  return (
    <DashboardLayout
      stylePreset="minimal"
      user={{
        name: 'Alex Chen',
        email: 'alex.chen@example.com',
        avatar: undefined,
        role: 'Premium User',
      }}
      notifications={mockNotifications}
    >
      <OverviewDashboard />
    </DashboardLayout>
  );
}