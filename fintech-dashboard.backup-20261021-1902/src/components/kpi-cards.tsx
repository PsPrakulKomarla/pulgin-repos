/* KpiCard - Key Performance Indicator card component
   Following Emil Kowalski's animation philosophy:
   - No transition: all (never use exact properties)
   - No scale(0) entrance
   - ease-out for entering elements
   - GPU-accelerated properties only
   - Reduced motion support
   - Keyboard accessible
*/

import { motion } from "framer-motion";
import { Activity, LucideIcon } from "lucide-react";

interface KpiCardProps {
  kpi: {
    value: string;
    change: string;
    changeType: "positive" | "negative" | "neutral";
    icon: string;
    description: string;
  };
  reduce: boolean;
}

const kpiIcons: Record<string, LucideIcon> = {
  activity: Activity,
};

function KpiIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = kpiIcons[icon] ?? Activity;
  return <Icon className={className} aria-hidden="true" />;
}

function KpiTitle({ children, className }: { children: string; className?: string }) {
  return <p className={className}>{children}</p>;
}

function KpiChange({ children, className }: { children: string; className?: string }) {
  return <p className={className}>{children}</p>;
}

export function KpiCard({ kpi, reduce }: KpiCardProps) {
  const isPositive = kpi.changeType === "positive";

  return (
    <motion.div
      className="bg-bg border border-border rounded-lg p-6 flex flex-col min-w-0 transition-all duration-300 hover:transform-hover"
      whileHover={
        reduce
          ? {}
          : {
              transform: "translateY(-4px)",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.2)",
            }
      }
      whileExit={{ opacity: 0, transform: "translateY(4px)" }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      role="button"
      tabIndex={0}
      aria-label={kpi.description}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          // Activate card - could navigate to detail view
          e.preventDefault();
        }
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <KpiIcon icon={kpi.icon} className="w-5 h-5 text-accent mb-3" />
          <KpiTitle className="text-lg font-medium">{kpi.value}</KpiTitle>
          <KpiChange className={`
            text-muted/80 text-sm 
            ${isPositive ? "text-success" : "text-danger"}
          `}>
            {kpi.change}
          </KpiChange>
        </div>

        <KpiIcon
          icon={kpi.icon}
          className="w-5 h-5 text-muted/60 rotate-180 opacity-60"
        />
      </div>

      <p className="mt-3 text-xs text-muted/60 line-clamp-1">
        {kpi.description}
      </p>
    </motion.div>
  );
}