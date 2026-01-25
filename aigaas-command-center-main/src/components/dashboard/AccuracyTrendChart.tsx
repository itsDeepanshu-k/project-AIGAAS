import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import * as api from "@/lib/api";

interface AccuracyData {
  time: string;
  accuracy: number;
}

const SLA_MIN_ACCURACY = 90;
const DEFAULT_DATA: AccuracyData[] = [
  { time: "Week 1", accuracy: 94 },
  { time: "Week 2", accuracy: 92 },
  { time: "Week 3", accuracy: 95 },
  { time: "Week 4", accuracy: 91 },
  { time: "Week 5", accuracy: 93 },
  { time: "Week 6", accuracy: 89 },
  { time: "Week 7", accuracy: 96 },
  { time: "Week 8", accuracy: 94 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="text-xs font-medium mb-1">{label}</p>
        <p className="text-xs text-primary">
          Accuracy: {payload[0].value}%
        </p>
      </div>
    );
  }
  return null;
};

export function AccuracyTrendChart() {
  const [data, setData] = useState<AccuracyData[]>(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAccuracyData = async () => {
      try {
        setLoading(true);
        // Try to fetch drift analysis which may contain accuracy metrics
        const response = await api.getDriftMetrics();
        
        if (response.success && response.data) {
          // If the backend returns accuracy trend data, use it
          if (Array.isArray(response.data)) {
            const formattedData = response.data.map((item: any) => ({
              time: item.time || item.period || item.name || "Period",
              accuracy: item.accuracy || item.value || 90,
            }));
            setData(formattedData);
          } else if (response.data.accuracyTrend && Array.isArray(response.data.accuracyTrend)) {
            const formattedData = response.data.accuracyTrend.map((item: any) => ({
              time: item.time || item.period || "Period",
              accuracy: item.accuracy || item.value || 90,
            }));
            setData(formattedData);
          }
        }
      } catch (error) {
        console.error("Failed to fetch accuracy data:", error);
        // Use default data on error
        setData(DEFAULT_DATA);
      } finally {
        setLoading(false);
      }
    };

    fetchAccuracyData();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Accuracy Trend
          </h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-xs text-muted-foreground">Accuracy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-status-error" />
            <span className="text-xs text-muted-foreground">Min SLA ({SLA_MIN_ACCURACY}%)</span>
          </div>
        </div>
      </div>

      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(220, 13%, 91%)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }}
            />
            <YAxis
              domain={[85, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={SLA_MIN_ACCURACY}
              stroke="hsl(0, 84%, 60%)"
              strokeDasharray="5 5"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="accuracy"
              stroke="hsl(210, 100%, 52%)"
              strokeWidth={2}
              dot={{ fill: "hsl(210, 100%, 52%)", strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, fill: "hsl(210, 100%, 52%)" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
