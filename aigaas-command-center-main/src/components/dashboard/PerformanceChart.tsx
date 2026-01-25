import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import * as api from "@/lib/api";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { name: "Jan", accuracy: 92, latency: 45 },
  { name: "Feb", accuracy: 94, latency: 42 },
  { name: "Mar", accuracy: 91, latency: 48 },
  { name: "Apr", accuracy: 95, latency: 38 },
  { name: "May", accuracy: 93, latency: 40 },
  { name: "Jun", accuracy: 96, latency: 35 },
  { name: "Jul", accuracy: 94, latency: 37 },
  { name: "Aug", accuracy: 97, latency: 32 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="text-xs font-medium mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p
            key={index}
            className="text-xs"
            style={{ color: entry.color }}
          >
            {entry.name}: {entry.value}
            {entry.name === "accuracy" ? "%" : "ms"}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function PerformanceChart() {
  const [chartData, setChartData] = useState<any[]>(data);

  useEffect(() => {
    const fetchTrendData = async () => {
      try {
        const response = await api.getDriftMetrics();
        if (response.success && response.data) {
          // Check for daily trends which include latency
          let trends = [];
          if (Array.isArray(response.data.daily_trends)) {
             trends = response.data.daily_trends;
          } else if (Array.isArray(response.data)) {
             trends = response.data;
          }

          if (trends.length > 0) {
            const formattedData = trends.map((item: any) => ({
              name: item.date || item.time || "Day",
              accuracy: item.accuracy || 0,
              latency: item.avg_latency || item.latency || 0,
            }));
            setChartData(formattedData);
          }
        }
      } catch (error) {
        console.error("Failed to fetch performance trend:", error);
      }
    };

    fetchTrendData();
    // Poll every 10 seconds to keep it relatively fresh without overloading
    const interval = setInterval(fetchTrendData, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Accuracy vs Latency Trend
          </h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-xs text-muted-foreground">Accuracy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-status-success" />
            <span className="text-xs text-muted-foreground">Latency</span>
          </div>
        </div>
      </div>

      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(210, 100%, 52%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(210, 100%, 52%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(220, 13%, 91%)"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="accuracy"
              stroke="hsl(210, 100%, 52%)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorAccuracy)"
            />
            <Area
              type="monotone"
              dataKey="latency"
              stroke="hsl(152, 60%, 42%)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorLatency)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
