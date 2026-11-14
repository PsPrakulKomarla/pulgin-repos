// Header Component
// Top navigation bar with search, user menu, notifications

'use client';

import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence, type Transition } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar, AvatarGroup } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/DropdownMenu';

const SPRING_GENTLE: Transition = { type: 'spring', stiffness: 180, damping: 24, mass: 1.0 };
const SPRING_PANEL: Transition = { type: 'spring', stiffness: 420, damping: 40, mass: 0.5 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };
const STAGGER_CHILDREN = 0.06;
import { Tooltip } from '@/components/ui/Tooltip';
import { Search, Bell, Moon, Sun, Monitor, ChevronDown, Grid, Settings, User, LogOut, Shield, HelpCircle } from 'lucide-react';

interface HeaderProps {
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
  onThemeToggle: () => void;
  theme: 'light' | 'dark' | 'system';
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

export function Header({
  sidebarOpen,
  onSidebarToggle,
  onThemeToggle,
  theme,
  stylePreset = 'minimal',
  user,
  notifications = [],
}: HeaderProps) {
  const tokens = getStylePreset(stylePreset);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [unreadCount] = useState(notifications.filter((n) => !n.read).length);

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return (
    <motion.header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 transition-all duration-300 ease-out',
        'bg-white/80 dark:bg-zinc-950/80 backdrop-blur-lg border-b',
        tokens.cardBorder,
        sidebarOpen ? 'left-64' : 'left-20'
      )}
      animate={{ left: sidebarOpen ? 256 : 80 }}
      transition={SPRING_GENTLE}
      role="banner"
    >
      <div className="flex items-center justify-between h-full px-4 gap-4">
        {/* Left: Sidebar toggle + Search */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={onSidebarToggle}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            className="lg:hidden"
          >
            <Grid className="w-5 h-5" />
          </Button>

          <Tooltip content="Search transactions, accounts..." side="bottom">
            <motion.div className="relative flex-1 max-w-md hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
              <Input
                type="search"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-zinc-100/50 dark:bg-zinc-900/50 border-zinc-200/50 dark:border-zinc-700/50 focus:bg-white dark:focus:bg-zinc-900"
                stylePreset={stylePreset}
              />
            </motion.div>
          </Tooltip>
        </div>

        {/* Right: Notifications, Theme, User */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <Tooltip content={`Notifications${unreadCount > 0 ? ` (${unreadCount})` : ''}`} side="bottom">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative h-10 w-10"
                  onClick={() => setNotificationOpen(!notificationOpen)}
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <motion.span
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs font-medium flex items-center justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={SPRING_PANEL}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="bottom" className="w-80">
                <div className="px-3 py-2 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-zinc-950 dark:text-white">Notifications</h4>
                    {unreadCount > 0 && (
                      <Button variant="ghost" size="sm" className="text-xs">
                        Mark all read
                      </Button>
                    )}
                  </div>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-zinc-500 dark:text-zinc-400">
                      <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No notifications</p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <DropdownMenuItem
                        key={notification.id}
                        inset
                        className={cn(
                          'p-3 gap-3',
                          !notification.read && 'bg-blue-50/50 dark:bg-blue-950/20'
                        )}
                      >
                        <div className={cn(
                          'w-2 h-2 rounded-full flex-shrink-0 mt-1.5',
                          notification.type === 'success' && 'bg-green-500',
                          notification.type === 'warning' && 'bg-amber-500',
                          notification.type === 'error' && 'bg-red-500',
                          notification.type === 'info' && 'bg-blue-500'
                        )} />
                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            'text-sm font-medium truncate',
                            !notification.read && 'font-semibold'
                          )}>
                            {notification.title}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                            {notification.message}
                          </p>
                          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                            {notification.time}
                          </p>
                        </div>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </Tooltip>

          {/* Theme Toggle */}
          <Tooltip content={`Theme: ${theme}`} side="bottom">
            <Button
              variant="ghost"
              size="icon"
              onClick={onThemeToggle}
              className="h-10 w-10"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Moon className="w-5 h-5" />
              ) : theme === 'light' ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Monitor className="w-5 h-5" />
              )}
            </Button>
          </Tooltip>

          {/* User Menu */}
          {user && (
            <Tooltip content={`${user.name} (${user.role || 'User'})`} side="bottom">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 gap-2 pr-3">
                    <Avatar src={user.avatar} name={user.name} size="sm" status="online" />
                    <span className="hidden sm:block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {user.name}
                    </span>
                    <ChevronDown className="w-4 h-4 text-zinc-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" side="bottom" className="w-56">
                  <div className="px-3 py-2 border-b border-zinc-200 dark:border-zinc-800">
                    <p className="font-medium text-zinc-950 dark:text-white">{user.name}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{user.email}</p>
                    {user.role && (
                      <Badge variant="outline" size="sm" className="mt-1">
                        {user.role}
                      </Badge>
                    )}
                  </div>
                  <DropdownMenuItem icon={<User className="w-4 h-4" />} inset>
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem icon={<Settings className="w-4 h-4" />} inset>
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem icon={<Shield className="w-4 h-4" />} inset>
                    Security
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem icon={<HelpCircle className="w-4 h-4" />} inset>
                    Help Center
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem icon={<LogOut className="w-4 h-4" />} inset destructive>
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </Tooltip>
          )}
        </div>
      </div>
    </motion.header>
  );
}