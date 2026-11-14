// Sidebar Component
// Animated sidebar with navigation, collapsible sections

'use client';

import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence, type Transition } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';
import { Button } from '@/components/ui/Button';
import { Avatar, AvatarGroup } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Separator } from '@/components/ui/Separator';
import { Tooltip } from '@/components/ui/Tooltip';

const SPRING_GENTLE: Transition = { type: 'spring', stiffness: 180, damping: 24, mass: 1.0 };
const SPRING_PANEL: Transition = { type: 'spring', stiffness: 420, damping: 40, mass: 0.5 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };
const STAGGER_CHILDREN = 0.06;
import {
  LayoutDashboard,
  CreditCard,
  TrendingUp,
  PieChart,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Bell,
  Mail,
  Shield,
  BarChart3,
  Wallet,
  Users,
  FileText,
  ArrowRight,
  Moon,
  Sun,
  Monitor,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  badge?: string;
  children?: NavItem[];
}

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  activeItem: string;
  onItemClick: (href: string) => void;
  stylePreset?: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
  user?: {
    name: string;
    email: string;
    avatar?: string;
  };
}

const navItems: NavItem[] = [
  { label: 'Overview', href: '/overview', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Accounts', href: '/accounts', icon: <CreditCard className="w-5 h-5" /> },
  { label: 'Investments', href: '/investments', icon: <TrendingUp className="w-5 h-5" /> },
  { label: 'Budgets', href: '/budgets', icon: <PieChart className="w-5 h-5" /> },
  { label: 'Transactions', href: '/transactions', icon: <BarChart3 className="w-5 h-5" /> },
  { label: 'Reports', href: '/reports', icon: <FileText className="w-5 h-5" /> },
];

const bottomItems: NavItem[] = [
  { label: 'Settings', href: '/settings', icon: <Settings className="w-5 h-5" /> },
  { label: 'Help', href: '/help', icon: <HelpCircle className="w-5 h-5" /> },
];

export function Sidebar({
  isOpen,
  onToggle,
  activeItem,
  onItemClick,
  stylePreset = 'minimal',
  user,
}: SidebarProps) {
  const tokens = getStylePreset(stylePreset);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['main']));

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  };

  const isSectionExpanded = (section: string) => expandedSections.has(section);

  return (
    <motion.aside
      className={cn(
        'fixed left-0 top-0 z-40 h-full transition-all duration-300 ease-out',
        'bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800',
        isOpen ? 'w-64' : 'w-20',
        'overflow-hidden flex flex-col'
      )}
      animate={{ width: isOpen ? 256 : 80 }}
      transition={SPRING_GENTLE}
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Logo / Brand */}
      <motion.div
        className={cn(
          'flex items-center justify-between h-16 px-4 border-b',
          tokens.cardBorder
        )}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ ...TRANSITION_FAST, delay: 0.1 }}
      >
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: isOpen ? 1 : 0, scale: isOpen ? 1 : 0.9 }}
          transition={TRANSITION_FAST}
          style={{ overflow: 'hidden', width: isOpen ? 'auto' : 0 }}
        >
          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', tokens.accentMuted, tokens.accentText)}>
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="font-semibold text-lg text-zinc-950 dark:text-white whitespace-nowrap">
            FinFlow
          </span>
        </motion.div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className="flex-shrink-0"
        >
          {isOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
        </Button>
      </motion.div>

      {/* Navigation */}
      <motion.nav
        className="flex-1 overflow-y-auto p-3 space-y-1"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...TRANSITION_FAST, delay: 0.2 }}
      >
        <AnimatePresence mode="popLayout">
          {isOpen && (
            <>
              <motion.div
                key="nav-main"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={TRANSITION_FAST}
              >
                <section aria-label="Main navigation">
                  <motion.h3
                    className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    MAIN
                  </motion.h3>
                  {navItems.map((item, index) => (
                    <NavItemComponent
                      key={item.href}
                      item={item}
                      isActive={activeItem === item.href}
                      onClick={() => onItemClick(item.href)}
                      stylePreset={stylePreset}
                      index={index}
                    />
                  ))}
                </section>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* User Section */}
      <motion.div
        className={cn('p-3 border-t', tokens.cardBorder)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...TRANSITION_FAST, delay: 0.3 }}
      >
        <AnimatePresence mode="popLayout">
          {isOpen && user && (
            <motion.div
              key="user"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={TRANSITION_FAST}
            >
              <div className="flex items-center gap-3 mb-3">
                <Avatar src={user.avatar} name={user.name} size="md" status="online" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-950 dark:text-white truncate">{user.name}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{user.email}</p>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-2 mt-3">
                <Tooltip content="Notifications" side="right">
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Bell className="w-5 h-5" />
                  </Button>
                </Tooltip>
                <Tooltip content="Messages" side="right">
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Mail className="w-5 h-5" />
                  </Button>
                </Tooltip>
                <Tooltip content="Security" side="right">
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Shield className="w-5 h-5" />
                  </Button>
                </Tooltip>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapsed mode user indicator */}
        {!isOpen && user && (
          <Tooltip content={`${user.name} - ${user.email}`} side="right">
            <Avatar src={user.avatar} name={user.name} size="sm" status="online" className="mx-auto" />
          </Tooltip>
        )}
      </motion.div>
    </motion.aside>
  );
}

function NavItemComponent({
  item,
  isActive,
  onClick,
  stylePreset,
  index,
}: {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
  stylePreset: 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';
  index: number;
}) {
  const tokens = getStylePreset(stylePreset);
  const hasChildren = item.children && item.children.length > 0;

  return (
    <Tooltip content={item.label} side="right" delay={200}>
      <motion.button
        onClick={onClick}
        className={cn(
          'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg',
          'transition-colors duration-150',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
          isActive
            ? `${tokens.accentMuted} ${tokens.accentText} font-medium`
            : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
        )}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ ...TRANSITION_FAST, delay: 0.2 + index * STAGGER_CHILDREN }}
        whileTap={{ scale: 0.98 }}
        aria-current={isActive ? 'page' : undefined}
      >
        <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center">{item.icon}</span>
        <span className="flex-1 text-left truncate font-medium">{item.label}</span>
        {item.badge && <Badge variant="default" size="sm">{item.badge}</Badge>}
      </motion.button>
    </Tooltip>
  );
}