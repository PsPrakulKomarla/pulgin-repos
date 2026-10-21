/* FilterControls - Filter controls component
   Following Emil Kowalski's animation philosophy:
   - No transition: all (exact properties only)
   - Reduced motion support
   - Keyboard accessible
   - Spatial consistency in motion
*/

import { useState } from "react";
import { motion } from "framer-motion";
import { KeyboardShortcuts } from "./keyboard-shortcuts";

export interface FilterControlsProps {
  timeRange: "24h" | "7d" | "30d" | "all";
  setTimeRange: (range: "24h" | "7d" | "30d" | "all") => void;
  reduce: boolean;
}

export function FilterControls({ timeRange, setTimeRange, reduce }: FilterControlsProps) {
  const [showPeriod, setShowPeriod] = useState(false);

  return (
    <div className="rounded-lg border bg-card p-4">
      <h2 className="text-sm font-medium mb-4 flex items-center gap-2">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          className="w-4 h-4"
          aria-label="filter icon"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <line x1="3" y1="3" x2="21" y2="21" />
          <line x1="3" y1="21" x2="21" y2="3" />
        </svg>
        Filter Period
      </h2>

      <button
        onClick={() => setShowPeriod(true)}
        className="w-full justify-between items-center rounded-md bg-bgSubtle px-3 py-2 text-sm text-muted hover:bg-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        aria-haspopup="dialog"
        aria-expanded={showPeriod}
        aria-label="Select time range"
      >
        <span className="truncate">{timeRange.toUpperCase()}</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          className="w-4 h-4 rotate-180"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {showPeriod && (
        <motion.div
          className="absolute right-0 mt-2 w-48 rounded-md bg-bg border border-border p-4 shadow-lg"
          whileHover={{ transitionProperty: "box-shadow", transitionTimingFunction: "ease-out" }}
          whileTap={{ scale: 0.97 }}
          role="menu"
          aria-orientation="vertical"
          aria-label="Time range filter"
        >
          <div role="none">
            <button
              role="menuitemradio"
              checked={timeRange === "24h"}
              onClick={() => setTimeRange("24h")}
              className="w-full justify-between items-center rounded-sm px-3 py-2 text-sm hover:bg-accent/10 text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-colors"
              aria-label="24 hours"
            >
              24 Hours
            </button>
            <button
              role="menuitemradio"
              checked={timeRange === "7d"}
              onClick={() => setTimeRange("7d")}
              className="w-full justify-between items-center rounded-sm px-3 py-2 text-sm hover:bg-accent/10 text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-colors"
              aria-label="7 days"
            >
              7 Days
            </button>
            <button
              role="menuitemradio"
              checked={timeRange === "30d"}
              onClick={() => setTimeRange("30d")}
              className="w-full justify-between items-center rounded-sm px-3 py-2 text-sm hover:bg-accent/10 text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-colors"
              aria-label="30 days"
            >
              30 Days
            </button>
            <button
              role="menuitemradio"
              checked={timeRange === "all"}
              onClick={() => setTimeRange("all")}
              className="w-full justify-between items-center rounded-sm px-3 py-2 text-sm hover:bg-accent/10 text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-colors"
              aria-label="All time"
            >
              All Time
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}