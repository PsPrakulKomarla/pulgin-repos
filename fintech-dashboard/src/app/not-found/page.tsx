// Not Found Page
// Custom 404 page

'use client';

import { motion, type Transition } from 'motion/react';
import { cn } from '@/lib/utils';
import { getStylePreset } from '@/lib/styles';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Home, Search, RefreshCw } from 'lucide-react';

const SPRING_GENTLE: Transition = { type: 'spring', stiffness: 180, damping: 24, mass: 1.0 };
const TRANSITION_FAST: Transition = { duration: 0.15, ease: [0.16, 1, 0.3, 1] };

export default function NotFound() {
  const tokens = getStylePreset('minimal');

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <motion.div
        className={cn('w-full max-w-md text-center', tokens.backgroundElevated, tokens.cardBorder, tokens.radius, tokens.shadow, 'p-8')}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={SPRING_GENTLE}
      >
        <motion.div
          className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center"
          initial={{ opacity: 0, scale: 0, rotate: -180 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ ...SPRING_GENTLE, delay: 0.2 }}
        >
          <span className="text-2xl">🔍</span>
        </motion.div>

        <motion.h1
          className="text-4xl font-bold text-zinc-950 dark:text-white mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...TRANSITION_FAST, delay: 0.3 }}
        >
          404
        </motion.h1>

        <motion.p
          className="text-lg text-zinc-600 dark:text-zinc-400 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...TRANSITION_FAST, delay: 0.4 }}
        >
          Page not found
        </motion.p>

        <motion.p
          className="text-zinc-500 dark:text-zinc-400 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...TRANSITION_FAST, delay: 0.5 }}
        >
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row gap-3 justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...TRANSITION_FAST, delay: 0.6 }}
        >
          <Button onClick={() => window.location.href = '/'} className="gap-2">
            <Home className="w-4 h-4" />
            Back to Dashboard
          </Button>
          <Button variant="outline" onClick={() => window.location.reload()} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}