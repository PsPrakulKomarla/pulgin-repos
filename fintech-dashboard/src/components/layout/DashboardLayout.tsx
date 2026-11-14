// Main Layout Component
// Dashboard layout with sidebar, header, and main content

'use client';

import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence, type Transition } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Toaster } from 'sonner';

const SPRING_GENTLE: Transition = { type: 'spring', stiffness: 180, damping: 24, mass: 1.0 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };
const STAGGER_CHILDREN = 0.06;

interface DashboardLayoutProps {
  children: ReactNode;
  stylePreset?: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
  user?: {
    name: string;
    email: string;
    avatar?: string;
    role?: string;
  };
  notifications?: Array<{
    id: string;
    title: string;
    message: string;
    time: string;
    read: boolean;
    type: 'info' | 'warning' | 'success' | 'error';
  }>;
}

export function DashboardLayout({
  children,
  stylePreset = 'minimal',
  user,
  notifications = [],
}: DashboardLayoutProps) {
  const tokens = getStylePreset(stylePreset);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [activeItem, setActiveItem] = useState('/overview');

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : prev === 'dark' ? 'system' : 'light'));
  };
  const handleItemClick = (href: string) => {
    setActiveItem(href);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) setSidebarOpen(false);
  };

  return (
    <div className={cn('min-h-screen', tokens.background)}>
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        activeItem={activeItem}
        onItemClick={handleItemClick}
        stylePreset={stylePreset}
        user={user}
      />

      {/* Header */}
      <Header
        sidebarOpen={sidebarOpen}
        onSidebarToggle={toggleSidebar}
        onThemeToggle={toggleTheme}
        theme={theme}
        stylePreset={stylePreset}
        user={user}
        notifications={notifications}
      />

      {/* Main Content */}
      <motion.main
        className={cn(
          'transition-all duration-300 ease-out min-h-screen pt-16',
          sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'
        )}
        animate={{ marginLeft: sidebarOpen ? 256 : 80 }}
        transition={SPRING_GENTLE}
        role="main"
      >
        <div className={cn('p-4 lg:p-6', tokens.background)}>
          <AnimatePresence mode="popLayout">
            <motion.div
              key={activeItem}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={TRANSITION_FAST}
              className="max-w-7xl mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.main>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && typeof window !== 'undefined' && window.innerWidth < 1024 && (
        <motion.div
          className="fixed inset-0 z-35 bg-black/50 lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <Toaster
        position="top-right"
        theme={theme === 'dark' ? 'dark' : 'light'}
        className={cn(tokens.card, tokens.cardBorder, tokens.radius, tokens.shadow)}
        toastOptions={{
          className: cn(tokens.card, tokens.cardBorder, tokens.radius, tokens.shadow),
          style: { backgroundColor: 'var(--surface)', color: 'var(--text-primary)' },
          duration: 4000,
        }}
      />
    </div>
  );
}