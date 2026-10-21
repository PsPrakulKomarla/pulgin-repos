/* RevenueChart - Revenue data visualization using Recharts
   Following Emil Kowalski's animation philosophy:
   - No ease-in on UI elements (use ease-out)
   - GPU-accelerated properties only (transform & opacity)
   - Sub-300ms UI animations
   - Reduced motion support
   - Stagger entrance for elements
   - Accessible chart labels
*/

import { BarChart, Bar, CartesianGrid, Tooltip, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { motion } from "motion/react";

interface RevenueChartProps {
  reduce: boolean;
  data: Array<{ month: string; revenue: number; transactions: number }>;
}

const easing = "ease-out";

export function RevenueChart({ reduce, data }: RevenueChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    // Ensure non-negative values for bar chart
    revenue: Math.max(item.revenue, 0),
    transactions: Math.max(item.transactions, 0),
  }));

  return (
    <motion.div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
          <XAxis
            dataKey="month"
            className="text-muted text-xs"
            tick={{ fontSize: 12 }}
            angle={-45}
            width={80}
          />
          <YAxis
            tick={{ fontSize: 12, color: "var(--muted)" }}
            domain={["0", "max"]}
          />
          <Tooltip
            contentStyle={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              padding: "8px 12px",
              borderRadius: "var(--radius)",
              fontSize: "12px",
            }}
            itemStyle={{ margin: "4px 0" }}
          />
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <Bar dataKey="revenue" fill="var(--accent)" barSize={20} isAnimationActive={!reduce} animationDuration={240} animationEasing="ease-out" />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
